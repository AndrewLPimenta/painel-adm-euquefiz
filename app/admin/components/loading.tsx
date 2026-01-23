import { Loader2 } from "lucide-react"

export function Loading({ 
  message = "Carregando...", 
  fullScreen = false,
  size = "default"
}: { 
  message?: string 
  fullScreen?: boolean
  size?: "small" | "default" | "large"
}) {
  const sizeClasses = {
    small: "h-6 w-6",
    default: "h-10 w-10",
    large: "h-16 w-16"
  }

  const textClasses = {
    small: "text-sm",
    default: "text-base",
    large: "text-lg"
  }

  return (
    <div className={`
      ${fullScreen ? 'fixed inset-0 z-50' : 'flex flex-col items-center justify-center min-h-[400px]'}
      flex flex-col items-center justify-center gap-4
      bg-background/80 backdrop-blur-sm
    `}>
      {/* Animated loader */}
      <div className="relative">
        {/* Outer ring */}
        <div className={`
          ${sizeClasses[size]}
          rounded-full border-4
          border-primary/20
        `}></div>
        
        {/* Spinning ring */}
        <div className={`
          ${sizeClasses[size]}
          absolute inset-0
          rounded-full border-4
          border-t-primary border-r-transparent border-b-transparent border-l-transparent
          animate-spin
        `}></div>
        
        {/* Optional: Dots animation */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-1 h-1 rounded-full bg-primary"
                style={{
                  animation: `bounce 1.4s infinite ${i * 0.16}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Message with fade animation */}
      <div className="space-y-2 text-center">
        <p className={`
          ${textClasses[size]} font-medium text-foreground
          animate-pulse
        `}>
          {message}
        </p>
        
        {/* Optional: Progress bar */}
        <div className="w-48 h-1 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-primary via-primary/70 to-primary animate-progress"
            style={{
              width: '60%',
              animation: 'progress 2s ease-in-out infinite',
            }}
          ></div>
        </div>
        
        {/* Subtle hint */}
        <p className="text-xs text-muted-foreground animate-fade-in">
          Por favor, aguarde...
        </p>
      </div>

      {/* Add custom animations to global styles */}
      <style jsx global>{`
        @keyframes bounce {
          0%, 80%, 100% {
            transform: scale(0);
            opacity: 0.3;
          }
          40% {
            transform: scale(1);
            opacity: 1;
          }
        }
        
        @keyframes progress {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(200%);
          }
        }
        
        @keyframes fade-in {
          0% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }
        
        .animate-bounce {
          animation: bounce 1.4s infinite;
        }
        
        .animate-progress {
          animation: progress 2s ease-in-out infinite;
        }
        
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        
        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>
    </div>
  )
}

// Alternative minimalist version
export function LoadingSkeleton() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
      <div className="relative">
        {/* Modern dot loader */}
        <div className="flex space-x-2">
          <div className="w-3 h-3 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-3 h-3 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-3 h-3 bg-primary rounded-full animate-bounce"></div>
        </div>
      </div>
      <p className="text-sm text-muted-foreground animate-pulse">Carregando...</p>
    </div>
  )
}

// Loading spinner only
export function LoadingSpinner({ size = 24 }: { size?: number }) {
  return (
    <div className="relative">
      <Loader2 
        className="animate-spin text-primary" 
        style={{ height: size, width: size }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent animate-spin"></div>
    </div>
  )
}

// Card skeleton loader
export function CardSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm animate-pulse">
      <div className="space-y-3">
        <div className="h-4 bg-muted rounded w-3/4"></div>
        <div className="h-4 bg-muted rounded w-1/2"></div>
        <div className="h-32 bg-muted rounded mt-4"></div>
        <div className="flex gap-2 mt-4">
          <div className="h-8 bg-muted rounded w-20"></div>
          <div className="h-8 bg-muted rounded w-20"></div>
        </div>
      </div>
    </div>
  )
}

// Dashboard loading skeleton
export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-10 bg-muted rounded w-64 animate-pulse"></div>
      
      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-lg border bg-card p-6 shadow-sm animate-pulse">
            <div className="flex items-center justify-between mb-4">
              <div className="space-y-2 w-full">
                <div className="h-4 bg-muted rounded w-24"></div>
                <div className="h-6 bg-muted rounded w-32"></div>
              </div>
              <div className="h-10 w-10 bg-muted rounded-full"></div>
            </div>
            <div className="h-2 bg-muted rounded w-full"></div>
          </div>
        ))}
      </div>
      
      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-lg border bg-card p-6 shadow-sm animate-pulse">
          <div className="h-6 bg-muted rounded w-48 mb-4"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
        <div className="rounded-lg border bg-card p-6 shadow-sm animate-pulse">
          <div className="h-6 bg-muted rounded w-48 mb-4"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    </div>
  )
}

export default Loading