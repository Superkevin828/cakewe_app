import { Cake, Sparkles, Lock } from "lucide-react";

interface NavbarProps {
  onScrollTo: (sectionId: string) => void;
  activeSection: string;
  onOpenAdmin: () => void;
  isAdminLoggedIn: boolean;
}

export default function Navbar({ onScrollTo, activeSection, onOpenAdmin, isAdminLoggedIn }: NavbarProps) {
  const navItems = [
    { id: "gallery", label: "Cake Gallery" },
    { id: "customizer", label: "Customizer" },
    { id: "reviews", label: "Reviews" },
    { id: "tracker", label: "Track Order" },
  ];

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-900 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div 
            onClick={() => onScrollTo("hero")} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="relative p-2.5 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl shadow-lg shadow-amber-950/40 group-hover:scale-105 transition-all">
              <Cake className="w-6 h-6 text-slate-950 stroke-[2.5]" />
              <div className="absolute -top-1.5 -right-1.5 p-0.5 bg-amber-400 rounded-full animate-pulse">
                <Sparkles className="w-3 h-3 text-slate-950" />
              </div>
            </div>
            <div>
              <span className="font-serif text-2xl font-semibold italic bg-gradient-to-r from-amber-100 via-amber-300 to-amber-100 bg-clip-text text-transparent">
                Velvet & Crumb
              </span>
              <p className="text-[9px] uppercase tracking-[0.25em] font-semibold text-amber-500 mt-0.5">
                Bespoke Confectionery
              </p>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onScrollTo(item.id)}
                className={`text-sm font-medium tracking-wide transition-all duration-200 cursor-pointer ${
                  activeSection === item.id
                    ? "text-amber-400 font-semibold drop-shadow-[0_0_8px_rgba(245,158,11,0.3)]"
                    : "text-slate-400 hover:text-slate-100"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Call To Action + Admin Entry */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenAdmin}
              className={`p-2.5 rounded-xl border transition-all duration-200 cursor-pointer flex items-center justify-center ${
                isAdminLoggedIn
                  ? "bg-amber-500/10 border-amber-500 text-amber-500 shadow-md shadow-amber-500/10"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-850"
              }`}
              title="Administrator Portal"
            >
              <Lock className={`w-4 h-4 ${isAdminLoggedIn ? "animate-pulse" : ""}`} />
              <span className="hidden lg:inline text-xs font-semibold ml-2">Admin Panel</span>
            </button>

            <button
              onClick={() => onScrollTo("customizer")}
              className="relative inline-flex items-center justify-center p-0.5 overflow-hidden text-xs font-semibold text-slate-950 rounded-xl group bg-gradient-to-br from-amber-400 to-amber-600 hover:text-slate-900 focus:ring-2 focus:outline-none focus:ring-amber-800 transition duration-300 shadow-md shadow-amber-950/20"
            >
              <span className="relative px-4 py-2.5 transition-all ease-in duration-75 bg-amber-400 group-hover:bg-opacity-0 rounded-lg text-slate-950 font-bold group-hover:text-amber-400">
                Order Custom Cake
              </span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
