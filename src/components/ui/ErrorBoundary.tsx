import React from 'react';
import { isChunkLoadError, triggerGuardedChunkReload } from '../../lib/lazyWithRetry';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  resetKey?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, isChunkError: false };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      isChunkError: isChunkLoadError(error),
    };
  }

  componentDidCatch(error: unknown) {
    if (isChunkLoadError(error)) {
      triggerGuardedChunkReload();
    }
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, isChunkError: false });
    }
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-[60vh] w-full flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full rounded-xl border border-[#e3e6e5] bg-white p-6 text-center space-y-4 shadow-sm">
          <h2 className="text-[18px] font-bold text-[#1c2423]">
            {this.state.isChunkError ? 'App update available' : 'Something went wrong'}
          </h2>
          <p className="text-[14px] text-[#606866] leading-relaxed">
            {this.state.isChunkError
              ? 'A newer version of RoomMitra was just deployed. Reload the page to load the latest update.'
              : 'This page hit an unexpected error. Reloading usually fixes it right away.'}
          </p>
          <div className="flex items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-10 px-5 rounded-lg bg-brand text-white text-[14px] font-semibold hover:bg-brand-hover"
            >
              Reload Page
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.href = '/';
              }}
              className="h-10 px-5 rounded-lg border border-[#c6cfcb] text-[#1c2423] text-[14px] font-semibold hover:bg-[#f7f8f8]"
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }
}
