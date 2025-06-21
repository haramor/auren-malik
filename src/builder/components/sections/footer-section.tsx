"use client";

import Footer from '../footer';
import { FooterSection } from '@/types/builder';

interface FooterSectionProps {
  section: FooterSection;
  isPreview?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
}

export default function FooterSectionComponent({
  section,
  isPreview = false,
  primaryColor,
  secondaryColor
}: FooterSectionProps) {
  return (
    <Footer
      logo={section.logo}
      description={section.description}
      socialLinks={section.socialLinks}
      companyLinks={section.companyLinks}
      supportLinks={section.supportLinks}
      legalLinks={section.legalLinks}
      isPreview={isPreview}
      primaryColor={primaryColor}
      secondaryColor={secondaryColor}
    />
  );
} 