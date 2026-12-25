import VishantiLogoIcon from "./VishantiLogoIcon";

function BrandLogo() {
    return (
        <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B1026] text-white shadow-lg border border-violet-500/30 overflow-hidden">
                <VishantiLogoIcon size={40} />
            </div>

            <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">
                    Vishanti
                </h2>
                <p className="text-sm text-indigo-200">
                    The self-fading tutor
                </p>
            </div>
        </div>
    );
}

export default BrandLogo;