import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { 
  Home, 
  ArrowLeft, 
  AlertTriangle, 
  Compass, 
  Pause, 
  Play,
  RotateCcw
} from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(15);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  // Auto-redirect countdown with pause/resume support
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate, isPaused]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/40 to-background flex items-center justify-center p-4 sm:p-6 md:p-8">
      <div className="max-w-xl w-full">
        {/* Main 404 Container */}
        <div className="bg-card text-card-foreground border border-border/80 rounded-3xl shadow-2xl p-6 sm:p-10 md:p-12 relative overflow-hidden text-center">
          {/* Subtle Ambient Radial Highlights */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-secondary/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

          <div className="relative z-10 space-y-8">
            {/* Header / 404 Number */}
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider mb-2">
                <Compass className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '6s' }} />
                <span>Error 404</span>
              </div>

              <h1 className="text-7xl sm:text-8xl md:text-9xl font-black text-primary tracking-tight font-serif flex items-center justify-center">
                <span>4</span>
                <span className="text-secondary mx-1">0</span>
                <span>4</span>
              </h1>

              <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                Page Not Found
              </h2>

              <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
                The page you are looking for might have been moved, renamed, or is temporarily unavailable.
              </p>
            </div>

            {/* Requested URL Details */}
            <div className="bg-muted/50 border border-border/60 rounded-xl p-3 sm:p-4 max-w-md mx-auto">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-muted-foreground">
                <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                <span>Requested:</span>
                <code className="bg-background border border-border/60 px-2 py-0.5 rounded font-mono text-foreground break-all">
                  {location.pathname}
                </code>
              </div>
            </div>

            {/* Auto-redirect Timer Controls */}
            <div className="space-y-2 max-w-sm mx-auto">
              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <span>
                  {isPaused ? (
                    'Redirect paused'
                  ) : (
                    <>
                      Redirecting to home in <strong className="text-primary font-semibold text-sm">{countdown}s</strong>
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => setIsPaused(!isPaused)}
                  className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors ml-1"
                  title={isPaused ? "Resume countdown" : "Pause countdown"}
                  aria-label={isPaused ? "Resume countdown" : "Pause countdown"}
                >
                  {isPaused ? <Play className="h-3.5 w-3.5 text-green-600" /> : <Pause className="h-3.5 w-3.5" />}
                </button>
                {isPaused && (
                  <button
                    type="button"
                    onClick={() => { setCountdown(15); setIsPaused(false); }}
                    className="p-1 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    title="Restart countdown"
                    aria-label="Restart countdown"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden border border-border/30">
                <div
                  className="bg-primary h-full transition-all duration-1000 ease-linear rounded-full"
                  style={{ width: `${(countdown / 15) * 100}%` }}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center pt-2">
              <Button
                type="button"
                onClick={() => navigate(-1)}
                variant="outline"
                className="w-full sm:w-auto min-h-[44px] px-6 font-medium"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Back
              </Button>

              <Button
                type="button"
                onClick={() => navigate('/')}
                className="w-full sm:w-auto min-h-[44px] px-6 bg-primary text-primary-foreground font-semibold hover:bg-primary/90 shadow-md"
              >
                <Home className="h-4 w-4 mr-2" />
                Return to Home
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;