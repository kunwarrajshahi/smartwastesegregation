"""Authentication and Role-Based Authorization Security Tests.

Verifies that public registration never grants privileged roles, client-supplied
roles are ignored, and administrator creation requires an authorized admin.
"""

import uuid
import pytest
from fastapi.testclient import TestClient

from app.database import SessionLocal
from app.main import app
from app.models.user import User
from app.utils.security import decode_access_token, hash_password


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def cleanup_emails():
    created: list[str] = []
    yield created
    if created:
        with SessionLocal() as db:
            db.query(User).filter(User.email.in_(created)).delete(synchronize_session=False)
            db.commit()


class TestRegistrationAndRBAC:
    def test_public_register_with_admin_role_forced_to_operator(
        self, client: TestClient, cleanup_emails
    ):
        email = f"priv_esc_{uuid.uuid4().hex[:8]}@ecosort.ai"
        cleanup_emails.append(email)

        resp = client.post(
            "/api/auth/register",
            json={
                "email": email,
                "password": "StrongTestPassword!1",
                "full_name": "Attempted Admin",
                "role": "admin",
            },
        )
        assert resp.status_code == 201
        data = resp.json()
        assert data["user"]["role"] == "operator"

        claims = decode_access_token(data["access_token"])
        assert claims is not None
        assert claims["role"] == "operator"

        me_resp = client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {data['access_token']}"},
        )
        assert me_resp.status_code == 200
        assert me_resp.json()["role"] == "operator"

    def test_public_register_with_operator_role(self, client: TestClient, cleanup_emails):
        email = f"operator_{uuid.uuid4().hex[:8]}@ecosort.ai"
        cleanup_emails.append(email)

        resp = client.post(
            "/api/auth/register",
            json={
                "email": email,
                "password": "StrongTestPassword!2",
                "full_name": "Standard Operator",
                "role": "operator",
            },
        )
        assert resp.status_code == 201
        assert resp.json()["user"]["role"] == "operator"

    def test_profile_update_cannot_escalate_role(self, client: TestClient, cleanup_emails):
        email = f"profile_esc_{uuid.uuid4().hex[:8]}@ecosort.ai"
        cleanup_emails.append(email)

        reg = client.post(
            "/api/auth/register",
            json={
                "email": email,
                "password": "StrongTestPassword!3",
                "full_name": "Normal User",
            },
        )
        assert reg.status_code == 201
        token = reg.json()["access_token"]

        upd = client.put(
            "/api/auth/profile",
            headers={"Authorization": f"Bearer {token}"},
            json={"full_name": "Updated User", "role": "admin"},
        )
        assert upd.status_code == 200
        assert upd.json()["role"] == "operator"
        assert upd.json()["full_name"] == "Updated User"

    def test_unauthorized_admin_account_creation(self, client: TestClient, cleanup_emails):
        target_email = f"unauth_admin_{uuid.uuid4().hex[:8]}@ecosort.ai"
        operator_email = f"op_caller_{uuid.uuid4().hex[:8]}@ecosort.ai"
        cleanup_emails.extend([target_email, operator_email])

        # Unauthenticated attempt -> 401
        unauth_resp = client.post(
            "/api/auth/admin/users",
            json={
                "email": target_email,
                "password": "StrongTestPassword!4",
                "full_name": "Unauthorized Admin",
                "role": "admin",
            },
        )
        assert unauth_resp.status_code == 401

        # Authenticated operator attempt -> 403
        reg = client.post(
            "/api/auth/register",
            json={
                "email": operator_email,
                "password": "StrongTestPassword!5",
                "full_name": "Regular Operator",
            },
        )
        assert reg.status_code == 201
        op_token = reg.json()["access_token"]

        forbidden_resp = client.post(
            "/api/auth/admin/users",
            headers={"Authorization": f"Bearer {op_token}"},
            json={
                "email": target_email,
                "password": "StrongTestPassword!4",
                "full_name": "Unauthorized Admin",
                "role": "admin",
            },
        )
        assert forbidden_resp.status_code == 403

        with SessionLocal() as db:
            assert db.query(User).filter(User.email == target_email).first() is None

    def test_authorized_admin_account_creation(self, client: TestClient, cleanup_emails):
        bootstrap_admin_email = f"bootstrap_admin_{uuid.uuid4().hex[:8]}@ecosort.ai"
        bootstrap_admin_pw = "BootstrapAdminPass!99"
        new_admin_email = f"created_admin_{uuid.uuid4().hex[:8]}@ecosort.ai"
        new_admin_pw = "CreatedAdminPass!88"
        cleanup_emails.extend([bootstrap_admin_email, new_admin_email])

        # Server-side bootstrap of an existing administrator
        with SessionLocal() as db:
            admin = User(
                id=str(uuid.uuid4()),
                email=bootstrap_admin_email,
                hashed_password=hash_password(bootstrap_admin_pw),
                full_name="Bootstrap Admin",
                role="admin",
                is_active=True,
            )
            db.add(admin)
            db.commit()

        login_resp = client.post(
            "/api/auth/login",
            json={"email": bootstrap_admin_email, "password": bootstrap_admin_pw},
        )
        assert login_resp.status_code == 200
        admin_token = login_resp.json()["access_token"]

        create_resp = client.post(
            "/api/auth/admin/users",
            headers={"Authorization": f"Bearer {admin_token}"},
            json={
                "email": new_admin_email,
                "password": new_admin_pw,
                "full_name": "Provisioned Admin",
                "role": "admin",
            },
        )
        assert create_resp.status_code == 201
        assert create_resp.json()["role"] == "admin"
        assert create_resp.json()["email"] == new_admin_email

        # Confirm the newly created admin can log in and retains admin role
        new_login = client.post(
            "/api/auth/login",
            json={"email": new_admin_email, "password": new_admin_pw},
        )
        assert new_login.status_code == 200
        assert new_login.json()["user"]["role"] == "admin"
        claims = decode_access_token(new_login.json()["access_token"])
        assert claims is not None
        assert claims["role"] == "admin"
