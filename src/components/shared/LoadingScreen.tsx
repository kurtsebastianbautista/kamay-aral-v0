export default function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-5">
      <div className="relative">
        {/* App icon */}
        <div className="w-20 h-20 bg-brand-blue rounded-3xl flex items-center justify-center shadow-lg">
          <img src="/icon.svg" alt="" className="w-12 h-12" />
        </div>
        {/* Spinner ring around icon */}
        <div className="absolute -inset-2 border-4 border-brand-blue/20 border-t-brand-blue rounded-full animate-spin" />
      </div>
      <div className="text-center">
        <p className="text-base font-bold text-gray-800">Kamay Aral</p>
        <p className="text-xs text-gray-400 mt-0.5">Filipino Sign Language</p>
      </div>
    </div>
  )
}
