import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-6 text-center">
      <div className="max-w-md space-y-5">
        <div className="inline-flex p-4 bg-rose-950/40 text-rose-400 rounded-2xl border border-rose-500/30 mb-2">
          <AlertCircle className="w-10 h-10" />
        </div>

        <h1 className="text-4xl font-extrabold tracking-tight text-slate-100">
          404 &bull; Page Not Found
        </h1>

        <p className="text-xs text-slate-400 leading-relaxed">
          The practice route or resource you requested does not exist or has been moved.
        </p>

        <div className="pt-4 flex items-center justify-center gap-3">
          <Link to="/dashboard">
            <Button variant="primary" icon={Home}>
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
