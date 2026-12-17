import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';

const FAQS = [
  {
    question: "How do I place an order?",
    answer: "You can place an order directly through our website by adding items to your cart and proceeding to checkout. Alternatively, you can contact us via WhatsApp for assistance."
  },
  {
    question: "Do you offer home delivery?",
    answer: "Yes, we offer home delivery across Tamil Nadu. Delivery times and charges may vary based on your location and the size of your order."
  },
  {
    question: "Is there a minimum order value?",
    answer: "Our minimum order value is ₹1,000 for local deliveries. For out-of-station deliveries, please check our shipping policy during checkout."
  },
  {
    question: "Are your crackers safe and certified?",
    answer: "Absolutely! All our products are sourced from licensed manufacturers in Sivakasi and adhere to strict safety and quality standards."
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major UPI apps (GPay, PhonePe, Paytm), Net Banking, and Credit/Debit cards. Cash on Delivery (COD) is available in select areas."
  }
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="pt-8 pb-10 bg-white">
      <div className="max-w-md md:max-w-3xl mx-auto px-4">
        <div className="text-center mb-8">
          <span className="text-[10px] tracking-[0.25em] uppercase text-[#7A8F63] font-bold">Have Questions?</span>
          <h2 className="font-serif text-2xl md:text-3xl text-[#3E4A34] mt-2 mb-3">Frequently Asked Questions</h2>
          <p className="text-sm text-[#3E4A34]/60">Find answers to common questions about our products, ordering, and delivery.</p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div 
                key={idx} 
                className={`border rounded-2xl overflow-hidden transition-colors duration-300 ${isOpen ? 'border-[#7A8F63] bg-[#F4F6F1]' : 'border-[#DDE5D3]/60 bg-white'}`}
              >
                <button 
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-4 md:p-5 text-left"
                >
                  <span className={`font-semibold text-sm md:text-base pr-4 transition-colors ${isOpen ? 'text-[#3E4A34]' : 'text-[#3E4A34]/80'}`}>
                    {faq.question}
                  </span>
                  <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-colors ${isOpen ? 'bg-[#7A8F63] text-white' : 'bg-[#F4F6F1] text-[#7A8F63]'}`}>
                    {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </div>
                </button>
                
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                    >
                      <div className="px-4 md:px-5 pb-4 md:pb-5 text-sm md:text-[15px] text-[#3E4A34]/70 leading-relaxed border-t border-[#DDE5D3]/30 pt-3">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
