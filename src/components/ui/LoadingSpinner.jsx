const LoadingSpinner = ({ fullScreen = false }) => (
  <div
    className={
      fullScreen
        ? "flex min-h-screen items-center justify-center"
        : "flex items-center justify-center"
    }
  >
    <div className="h-10 w-10 animate-spin rounded-full border-2 border-sand-300 border-t-ink-900" />
  </div>
);

export default LoadingSpinner;
