interface ProgressIndicatorProps {
  currentStep: number
  totalSteps: number
}

export default function ProgressIndicator({ currentStep, totalSteps }: ProgressIndicatorProps) {
  return (
    <div className="flex justify-center items-center gap-3 mb-12">
      {Array.from({ length: totalSteps }).map((_, index) => (
        <div key={index} className="flex items-center">
          <div
            className={`h-2 w-12 md:w-16 rounded-full transition-all duration-300 ${
              index + 1 <= currentStep ? "bg-primary" : "bg-border"
            }`}
          />
        </div>
      ))}
    </div>
  )
}
