import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { FAQ_ITEMS } from '@/lib/mock-data';

export default function FAQSection() {
  return (
    <section className="py-20 bg-[#FBF6F3]">
      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-12">
          <div className="text-[10px] tracking-[0.25em] uppercase text-[#3E4A34]/50 mb-3">Questions</div>
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-px w-12 bg-[#DDE5D3]" />
            <h2 className="font-serif text-3xl md:text-4xl text-[#3E4A34]">Frequently Asked Questions</h2>
            <div className="h-px w-12 bg-[#DDE5D3]" />
          </div>
        </div>
        <Accordion type="single" collapsible className="space-y-2">
          {FAQ_ITEMS.map((item, i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="border border-[#DDE5D3] rounded-sm px-6 bg-white">
              <AccordionTrigger className="font-serif text-sm text-[#3E4A34] py-5 hover:text-[#7A8F63] hover:no-underline text-left">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-[#3E4A34]/60 leading-relaxed pb-5">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
