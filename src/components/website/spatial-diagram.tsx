import styles from "./spatial-explorer.module.css";

export function SpatialDiagram() {
  return (
    <svg className={styles.diagram} viewBox="0 0 700 665" aria-hidden="true">
      <defs>
        <pattern id="explorer-diagram-roof" width="13" height="7" patternUnits="userSpaceOnUse">
          <rect width="13" height="7" fill="#9f513c" />
          <path d="M0 6H13M3 0V6M10 3V6" stroke="#733c2d" strokeWidth="1" fill="none" />
        </pattern>
        <pattern id="explorer-diagram-yard" width="21" height="19" patternUnits="userSpaceOnUse" patternTransform="skewX(-28)">
          <path d="M0 0H21V19H0Z" fill="#a35b47" />
          <path d="M0 0h10.5v9.5H0Zm10.5 9.5H21V19H10.5Z" fill="#65584e" />
        </pattern>
        <pattern id="explorer-diagram-stone" width="24" height="12" patternUnits="userSpaceOnUse">
          <rect width="24" height="12" fill="#afa092" />
          <path d="M0 5h24M8 0v5m9 0v7" stroke="#e5d7c6" strokeWidth="1" />
        </pattern>
      </defs>
      <path className={styles.diagramGuides} d="M143 161V527M563 161V527" fill="none" stroke="#a89b86" strokeDasharray="4 4" />
      <g className={styles.diagramGround}>
        <path d="M79 571 165 495 576 495 650 571 544 614H155Z" fill="url(#explorer-diagram-yard)" stroke="#6a5849" />
        <path d="M127 526 177 441 567 441 603 522 566 567H142Z" fill="#dbc8a8" />
        <path d="M131 512h467l-41 50H146Z" fill="url(#explorer-diagram-stone)" stroke="#8f7f71" />
        <path d="M144 497 191 422H552l40 75-43 34H159Z" fill="#e4d2b1" />
        <path d="M178 504V434l24-40h342l31 39v70l-19 13v-69l-21-41H211l-18 40v69Z" fill="#d9c3a5" />
        <path d="M201 408H542v8H201ZM274 414h14v78h-14Zm147 0h14v78h-14Z" fill="#9e714f" />
        <path d="M165 512h141v17H165Zm241 0h151v17H406Z" fill="#f1e2c8" stroke="#77604d" strokeWidth="3" />
        <path d="M318 505h78l32 82H285Z" fill="#bf9770" />
        <path d="M309 531h95m-105 19h109m-115 18h125" stroke="#ead1aa" strokeWidth="3" />
        {[182, 265, 443, 528].map((x) => <path key={x} d={`M${x} 519v-81m-5 4h10m-10 74h10`} stroke="#9a6040" strokeWidth="12" />)}
        <path d="M333 466h47v31h-47Z" fill="#f5e7cc" stroke="#785741" strokeWidth="4" />
      </g>
      <g className={styles.diagramFirst}>
        <path d="M142 307 199 239 537 239 589 308 543 357H164Z" fill="#d1b08b" stroke="#ad8a68" />
        <path d="M169 304V253l49-54h293l56 53v51l-16 15v-61l-46-43H225l-40 43v60Z" fill="#e5d2b7" />
        <path d="M218 210h291v37H218Zm71 16h14v90h-14Zm114 0h14v90h-14Z" fill="#d3b596" />
        <path d="M215 247h60v57h-60Zm221 0h61v58h-61Z" fill="#ece0c9" stroke="#927050" strokeWidth="5" />
        <path d="M168 309v35h375l45-40m-419 13h373l43-33" fill="none" stroke="#8e5f3d" strokeWidth="7" />
        {Array.from({ length: 24 }, (_, index) => <path key={index} d={`M${174 + index * 16} 319v22`} stroke="#8a603d" strokeWidth="3" />)}
      </g>
      <g className={styles.diagramRoof}>
        <path d="M120 160 240 83 488 71 593 151 515 186 176 190Z" fill="url(#explorer-diagram-roof)" stroke="#663127" strokeWidth="3" />
        <path d="M170 116 255 42 457 37 542 105 474 131 247 143Z" fill="url(#explorer-diagram-roof)" stroke="#663127" strokeWidth="3" />
        <path d="m321 174 49-44 64 38-16 8H319Z" fill="#f2e5d0" stroke="#ab8c73" strokeWidth="3" />
        <path d="m348 169 24-24 33 23m-45-2 12-12 14 12" stroke="#ab8c73" strokeWidth="2" fill="none" />
      </g>
    </svg>
  );
}
