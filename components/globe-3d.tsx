'use client'

export default function Globe3D({ className = "" }: { className?: string }) {
  return (
    <div className={`${className} flex items-center justify-center`}>
      <div className="relative w-full max-w-[400px] aspect-square">
        {/* Outer glow */}
        <div className="absolute inset-0 rounded-full bg-[#2dd4bf]/5 animate-pulse" />
        
        {/* Globe body */}
        <div 
          className="absolute inset-[10%] rounded-full border border-[#2dd4bf]/20 overflow-hidden"
          style={{
            background: 'radial-gradient(circle at 35% 35%, #1a3a4a 0%, #0f2027 50%, #0a1520 100%)',
            boxShadow: '0 0 60px rgba(45, 212, 191, 0.1), inset 0 0 40px rgba(45, 212, 191, 0.05)',
          }}
        >
          {/* Latitude lines */}
          {[20, 35, 50, 65, 80].map((top) => (
            <div
              key={top}
              className="absolute left-0 right-0 border-t border-[#2dd4bf]/10"
              style={{ top: `${top}%` }}
            />
          ))}
          
          {/* Animated longitude line */}
          <div 
            className="absolute top-0 bottom-0 w-px bg-[#2dd4bf]/15"
            style={{ 
              left: '50%',
              animation: 'spin 20s linear infinite',
            }}
          />
        </div>

        {/* Orbit ring 1 */}
        <div 
          className="absolute inset-[5%] rounded-full border border-[#2dd4bf]/10"
          style={{ animation: 'spin 30s linear infinite' }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#2dd4bf]/60" />
        </div>

        {/* Orbit ring 2 */}
        <div 
          className="absolute inset-0 rounded-full border border-[#2dd4bf]/5"
          style={{ animation: 'spin 40s linear infinite reverse' }}
        >
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#2dd4bf]/40" />
        </div>
      </div>
    </div>
  )
}
