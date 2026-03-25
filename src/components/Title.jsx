import Image from "next/image";

export default function Title ({ children, className }) {
  
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <div className="absolute top-1/2 left-0 transform -translate-y-1/2 z-0">
        <Image
            src="/Circles_title.svg"
            width={40}
            height={40}
            alt="cercles"
        />
      </div>
      <h2 className="relative z-9 text-2xl font-bold left-3.25 text-neutral">
        {children} 
      </h2>
      
    </div>
  );
};