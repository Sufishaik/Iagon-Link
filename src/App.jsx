import { useEffect, useRef, useState } from "react";

export default function App() {
  const [activeTab, setActiveTab] = useState("tab2");
  const tab1Ref = useRef(null);
  const tab2Ref = useRef(null);
  const svgRef = useRef(null);
  const rafRef = useRef(null);


  const h1 = useRef(0);
  const h2 = useRef(1);

  const [pathD, setPathD] = useState("");

  const VW = 1000;
  const VH = 28;
  const MAX_BH = 20;
  const BW = 65;


  const getCx = (tab) => {
    const svg = svgRef.current;
    const el = tab === "tab1" ? tab1Ref.current : tab2Ref.current;
    if (!svg || !el) return null;
    const sr = svg.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    return ((er.left + er.right) / 2 - sr.left) / sr.width * VW;
  };

  const buildPath = (cx1, bh1, cx2, bh2) => {



    const bump = (cx, bh) => {
      const c = Math.max(BW + 5, Math.min(VW - BW - 5, cx));
      const L = c - BW;
      const R = c + BW;
      const TOP = VH - MAX_BH * bh;
      return { L, R, TOP, c };
    };

    const b1 = bump(cx1, bh1);
    const b2 = bump(cx2, bh2);


    const bumps = [b1, b2].sort((a, b) => a.L - b.L);

    let path = `M 0,${VH} `;

    for (const b of bumps) {
      path += `L ${b.L},${VH} `;
      path += `C ${b.L + BW * 0.4},${VH} ${b.L + BW * 0.5},${b.TOP} ${b.c},${b.TOP} `;
      path += `C ${b.R - BW * 0.5},${b.TOP} ${b.R - BW * 0.4},${VH} ${b.R},${VH} `;
    }

    path += `L ${VW},${VH} L ${VW},${VH} L 0,${VH} Z`;
    return path;
  };

  const animate = (fromTab, toTab) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const duration = 800;
    const startTime = performance.now();


    const easeOutSpring = (t) => {
      const c4 = (2 * Math.PI) / 3;
      return t === 0 ? 0 : t === 1 ? 1 :
        Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
    };


    const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

    const startH_from = fromTab === "tab1" ? h1.current : h2.current;
    const cx1 = getCx("tab1");
    const cx2 = getCx("tab2");
    if (!cx1 || !cx2) return;

    const tick = (now) => {
      const t = Math.min((now - startTime) / duration, 1);


      const hFrom = startH_from * (1 - easeOutQuart(Math.min(t * 2, 1)));


      const hTo = Math.max(0, easeOutSpring(t));

      if (fromTab === "tab1") { h1.current = hFrom; h2.current = hTo; }
      else { h2.current = hFrom; h1.current = hTo; }

      setPathD(buildPath(cx1, h1.current, cx2, h2.current));

      if (t < 1) rafRef.current = requestAnimationFrame(tick);
      else {
        if (fromTab === "tab1") { h1.current = 0; h2.current = 1; }
        else { h2.current = 0; h1.current = 1; }
        setPathD(buildPath(cx1, h1.current, cx2, h2.current));
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handleTabClick = (tab) => {
    if (tab === activeTab) return;
    const prev = activeTab;
    setActiveTab(tab);
    animate(prev, tab);
  };

  useEffect(() => {
    const init = () => {
      const cx1 = getCx("tab1");
      const cx2 = getCx("tab2");
      if (!cx1 || !cx2) return;

      h1.current = 0;
      h2.current = 1;
      setPathD(buildPath(cx1, 0, cx2, 1));
    };
    const t = setTimeout(init, 50);
    window.addEventListener("resize", init);
    return () => { clearTimeout(t); window.removeEventListener("resize", init); };
  }, []);


  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="  border-2 border-slate-700 rounded-[50px] p bg-black">

        <div className="flex gap-12 p-8 pb-4 justify-end mr-15">
          <button
            ref={tab1Ref}
            onClick={() => handleTabClick("tab1")}
            className={`text-xl transition-colors relative pb-2 cursor-pointer ${activeTab === "tab1"
              ? "text-blue-500"
              : "text-slate-500 hover:text-slate-400"
              }`}
          >
            MenuItem
          </button>
          <button
            ref={tab2Ref}
            onClick={() => handleTabClick("tab2")}
            className={`text-xl transition-colors relative pb-2  cursor-pointer ${activeTab === "tab2"
              ? "text-blue-500"
              : "text-slate-500 hover:text-slate-400"
              }`}
          >
            MenuItem
          </button>
        </div>


        <div className="relative ">

          <svg ref={svgRef} width="100%" height={VH}
            viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none"
            style={{ display: "block", border: "none", marginBottom: -1 }}>
            {pathD && <path d={pathD} fill={"#dde3ee"} />}
          </svg>


          <div className="bg-[#dde3ee]  min-h-[400px]  p-12 rounded-t-[50px] rounded-b-[40px]">

            {activeTab === "tab1" && (
              <div className="text-slate-700" />


            )}
            {activeTab === "tab2" && (
              <div className="text-slate-700" />


            )}
          </div>
        </div>
      </div>
    </div >
  );
}