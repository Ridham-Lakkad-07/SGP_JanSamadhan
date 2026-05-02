export function StatusTimeline({ steps }) {
  return (
    <ol className="space-y-4">
      {steps.map((step, index) => {
        const isComplete = step.state === 'completed';
        const isCurrent = step.state === 'current';

        return (
          <li key={step.label} className="relative flex gap-4">
            <div className="flex flex-col items-center">
              <span
                className={`mt-1 h-4 w-4 rounded-full border-2 ${
                  isComplete || isCurrent
                    ? 'border-sky-700 bg-sky-700'
                    : 'border-sky-200 bg-white'
                }`}
              />
              {index !== steps.length - 1 ? <span className="mt-1 h-10 w-px bg-sky-100" /> : null}
            </div>
            <div>
              <p className={`font-medium ${isCurrent ? 'text-sky-800' : 'text-slate-800'}`}>{step.label}</p>
              {step.date ? <p className="text-xs text-slate-500">{step.date}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}