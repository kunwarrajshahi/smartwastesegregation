import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../design-system/Card';
import Badge, { ConfidenceBadge } from '../../design-system/Badge';
import Button from '../../design-system/Button';
import { WASTE_CATEGORIES, normalizeCategoryKey } from '../../design-system/tokens';
import { resolveImageUrl, formatTimeAgo } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';
import { History, Eye, ArrowRight, RefreshCw, CheckCircle2, Clock, Scan, LogIn } from 'lucide-react';

export const RecentPredictionsList = ({
  predictions = [],
  onSelectScan,
  onViewAllClick,
  onScanClick,
  onRefreshScans,
}) => {
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleManualRefresh = async () => {
    if (onRefreshScans) {
      setIsRefreshing(true);
      try {
        await onRefreshScans();
      } finally {
        setIsRefreshing(false);
      }
    }
  };

  const displayScans = predictions.slice(0, 5);

  return (
    <Card>
      <CardHeader
        action={
          <div className="flex items-center gap-2">
            {onRefreshScans && (
              <Button
                size="xs"
                variant="outline"
                leftIcon={RefreshCw}
                isLoading={isRefreshing}
                onClick={handleManualRefresh}
                title="Fetch latest scans from database"
              >
                Refresh
              </Button>
            )}
            <Button
              size="xs"
              variant="ghost"
              rightIcon={ArrowRight}
              onClick={onViewAllClick}
            >
              View Full History
            </Button>
          </div>
        }
      >
        <CardTitle className="flex items-center gap-2">
          <History size={18} className="text-forest-700" />
          Recent Scans
        </CardTitle>
        <CardDescription>
          Your most recently classified waste items
        </CardDescription>
      </CardHeader>

      <CardContent noPadding>
        {/* Account Banner */}
        <div className="px-5 py-2.5 bg-forest-50/50 border-b border-forest-100/60 flex flex-wrap items-center justify-between text-xs text-forest-900 gap-2">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-700">
              {isAuthenticated && user?.email
                ? `Showing scans for ${user.email}`
                : 'Sign in to access your saved classifications'}
            </span>
          </div>
          {isAuthenticated && predictions.length > 0 && (
            <span className="text-[11px] font-medium text-forest-700 shrink-0">
              {predictions.length} {predictions.length === 1 ? 'scan' : 'scans'}
            </span>
          )}
        </div>

        {displayScans.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-forest-50 text-forest-700 flex items-center justify-center mx-auto mb-3 border border-forest-100">
              <History size={24} />
            </div>
            <h4 className="text-sm font-bold text-slate-800">
              {isAuthenticated ? 'No scans yet' : 'Sign in to view your history'}
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              {isAuthenticated
                ? 'Upload an image in Waste Detection to see your recent classifications here.'
                : 'Scan history is private to your account. Sign in to view and save your classifications.'}
            </p>
            {isAuthenticated ? (
              (onScanClick || onViewAllClick) && (
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={Scan}
                  onClick={onScanClick || onViewAllClick}
                >
                  Scan an Image
                </Button>
              )
            ) : (
              <Button
                size="sm"
                variant="primary"
                leftIcon={LogIn}
                onClick={() => openAuthModal && openAuthModal('login')}
              >
                Sign In
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-5 py-3">File / Item</th>
                  <th className="px-4 py-3">Predicted Category</th>
                  <th className="px-4 py-3">Confidence</th>
                  <th className="px-4 py-3">Assigned Bin</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {displayScans.map((scan) => {
                  const rawCategory = scan.predictedClass || scan.category;
                  const catKey = normalizeCategoryKey(rawCategory);
                  const cat = WASTE_CATEGORIES[catKey] || WASTE_CATEGORIES.miscellaneous_trash;
                  const imgSrc = resolveImageUrl(scan.imageUrl || scan.sampleImage) || cat.sampleImages?.[0];
                  const timeDisplay = formatTimeAgo(scan.timestamp || scan.created_at);

                  return (
                    <tr
                      key={scan.id}
                      onClick={() => onSelectScan && onSelectScan(scan)}
                      className="hover:bg-forest-50/30 transition-colors cursor-pointer group"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg overflow-hidden border border-slate-200 shrink-0 shadow-2xs bg-slate-100 flex items-center justify-center">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={scan.filename || scan.item}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                onError={(e) => {
                                  // Fallback to category color block if image fails to load
                                  e.currentTarget.style.display = 'none';
                                }}
                              />
                            ) : (
                              <span className="text-[10px] font-bold text-slate-400">
                                {cat.name.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate max-w-[180px] group-hover:text-forest-900 transition-colors">
                              {scan.filename || scan.item}
                            </p>
                            <p className="text-[11px] text-slate-400 font-mono">
                              {scan.id} {scan.weight_kg ? `• ${scan.weight_kg} kg` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge category={catKey} size="sm" dot>
                          {cat.name}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <ConfidenceBadge score={scan.confidence} size="sm" />
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs font-medium text-slate-700 truncate block max-w-[140px]">
                          {scan.destinationBin || cat.binName}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {scan.isVerified ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 size={11} /> Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock size={11} /> Pending
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-xs font-medium" title={scan.timestamp}>
                        {timeDisplay}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Button
                          size="xs"
                          variant="outline"
                          leftIcon={Eye}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectScan && onSelectScan(scan);
                          }}
                        >
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentPredictionsList;
