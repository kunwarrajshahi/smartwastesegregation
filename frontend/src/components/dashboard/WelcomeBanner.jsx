import React from 'react';
import { Scan, ArrowRight, ShieldCheck, Leaf } from 'lucide-react';
import Button from '../../design-system/Button';

/**
 * Dashboard Welcome Banner
 */
export const WelcomeBanner = ({ onScanClick }) => {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-forest-900 to-forest-800 text-white p-6 sm:p-8 shadow-card border border-forest-700/50">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
            Smart Waste Segregation
          </h2>

          <p className="text-xs sm:text-sm text-forest-100/90 leading-relaxed max-w-xl">
            Upload a photo to sort waste across 9 recyclable, compostable, and residual categories with clear bin-disposal instructions.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-4 text-xs text-forest-200">
            <span className="flex items-center gap-1.5">
              <ShieldCheck size={15} className="text-emerald-400" /> 9 Waste Categories
            </span>
            <span className="flex items-center gap-1.5">
              <Leaf size={15} className="text-emerald-400" /> Trained on RealWaste (4,752 images)
            </span>
          </div>
        </div>

        <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <Button
            size="lg"
            variant="secondary"
            leftIcon={Scan}
            rightIcon={ArrowRight}
            onClick={onScanClick}
            className="shadow-sm bg-white hover:bg-forest-50 font-semibold text-forest-900 border-0"
          >
            Scan Waste
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeBanner;
