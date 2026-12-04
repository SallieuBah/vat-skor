/**
 * VAT Enerji wordmark, rebuilt as text in the brand colours
 * (blue #2462ab, grey #666866). Replace with the official logo file when available.
 */
export function VatLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex flex-col items-center rounded-xl bg-white px-3 py-1.5 leading-none shadow-lg shadow-black/20 ${className}`}>
      <span className="font-sans text-[1.35rem] font-semibold tracking-tight whitespace-nowrap">
        <span className="text-vat-blue">VAT</span>
        <span className="text-vat-gray">ENERJİ</span>
      </span>
      <span className="mt-0.5 text-[0.5rem] font-semibold tracking-wide whitespace-nowrap text-vat-gray">Verimlilik Artırıcı Teknolojiler</span>
    </span>
  );
}
