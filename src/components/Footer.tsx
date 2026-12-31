import { ExternalLink, Facebook, Mail, MapPin, Phone } from 'lucide-react';
import { safeExternalUrl } from '../data/storeData';
import { useStore } from '../context/StoreContext';

interface FooterProps {
  onNavigateSection?: (sectionId: string) => void;
}

export function Footer({ onNavigateSection }: FooterProps) {
  const { company } = useStore();

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (onNavigateSection) {
      e.preventDefault();
      onNavigateSection(id);
    }
  };

  if (!company) return null;

  return (
    <footer className="bg-[#120207] text-[#DFD0B7] border-t border-[#C9A25E]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              {company.logoCrest && (
                <img
                  src={company.logoCrest}
                  alt={company.nameBn}
                  className="w-11 h-11 rounded-full object-cover border border-[#C9A25E]/50"
                />
              )}
              <div>
                <p className="font-display text-xl font-bold text-[#F3E2BE]">
                  {company.nameBn}
                </p>
                <p className="text-xs tracking-widest text-[#C9A25E]">
                  {company.nameEn}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#CDBB9D] max-w-sm">
              {company.sloganLine1} {company.sloganLine2}
            </p>
            <p className="mt-4 text-xs text-[#B5A184] tabular-nums">
              {company.followers} followers · {company.following} following · Messenger: {company.messengerName}
            </p>
            <div className="mt-4">
              <a
                href="https://www.facebook.com/profile.php?id=61594821873977"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1877F2]/15 hover:bg-[#1877F2] border border-[#1877F2]/40 text-[#E4C993] hover:text-white text-xs font-semibold transition-colors"
              >
                <Facebook className="w-4 h-4" />
                <span>Facebook পেজে ভিজিট করুন</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="font-display text-base font-semibold text-[#F3E2BE] mb-4">
              দ্রুত লিংক
            </h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { id: 'home', label: 'হোম' },
                { id: 'categories', label: 'ক্যাটাগরি সমূহ' },
                { id: 'collection', label: 'কালেকশন' },
                { id: 'reseller', label: 'রিসেলার নিয়োগ' },
                { id: 'contact', label: 'যোগাযোগ' },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => handleLink(e, link.id)}
                    className="text-[#CDBB9D] hover:text-[#E4C993] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact Summary */}
          <div className="md:col-span-4">
            <h3 className="font-display text-base font-semibold text-[#F3E2BE] mb-4">
              যোগাযোগের তথ্য
            </h3>
            <ul className="space-y-3 text-sm text-[#CDBB9D]">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#C9A25E] mt-0.5 shrink-0" />
                <div className="tabular-nums">
                  <p>মডারেটর: {company.primaryPhone} (WhatsApp / IMO)</p>
                  <p>পরিচালক: {company.directorPhone} (WhatsApp / IMO)</p>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C9A25E] shrink-0" />
                <a
                  href={`mailto:${company.email}`}
                  className="hover:text-[#E4C993] break-all"
                >
                  {company.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#C9A25E] shrink-0" />
                <span>{company.locationEn}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Developer Credit */}
        <div className="mt-12 pt-6 border-t border-[#C9A25E]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#B5A184]">
          <p>
            © {new Date().getFullYear()} {company.nameBn}। সর্বস্বত্ব সংরক্ষিত।
          </p>
          {company.developerName && (
            <p>
              Developed by{' '}
              <a
                href={safeExternalUrl(company.developerUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#E4C993] hover:text-white font-semibold underline decoration-[#C9A25E]/50 underline-offset-4 transition-colors"
              >
                <span>{company.developerName}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
