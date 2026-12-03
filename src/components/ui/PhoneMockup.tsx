import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";

type MockupVariant = "hero-main" | "hero-left" | "hero-right" | "cta";

interface PhoneMockupProps {
  className?: string;
  rotate?: number;
  yOffset?: number;
  delay?: number;
  variant?: MockupVariant;
}

const MOCKUP_IMAGES: Record<MockupVariant, string> = {
  "hero-main": "/assets/images/mockups/mockup1.jpg",
  "hero-left": "/assets/images/mockups/mockup2.jpg",
  "hero-right": "/assets/images/mockups/mockup4.jpg",
  "cta": "/assets/images/mockups/mockup5.jpg",
};

export const PhoneMockup = ({
  className = "",
  rotate = 0,
  yOffset = 0,
  delay = 0,
  variant = "hero-main",
}: PhoneMockupProps) => {
  const mockupImage = MOCKUP_IMAGES[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, rotate: rotate - 10 }}
      animate={{ opacity: 1, y: yOffset, rotate: rotate }}
      transition={{ duration: 1, delay: delay, ease: "easeOut" }}
      className={`relative w-[240px] sm:w-[280px] h-[500px] sm:h-[580px] bg-slate-50 rounded-[2.5rem] border-[6px] border-gray-900 shadow-2xl overflow-hidden ${className}`}
    >
      {/* Top Notch */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-900 rounded-b-2xl z-40"></div>

      {/* App Content as an Image */}
      <div className="w-full h-full relative z-10 overflow-hidden">
        <Image 
          src={mockupImage}
          alt="Bloom Haven App Screen"
          fill
          sizes="(max-width: 640px) 240px, 280px"
          className="object-cover object-top"
          quality={100}
        />
      </div>
    </motion.div>
  );
};
