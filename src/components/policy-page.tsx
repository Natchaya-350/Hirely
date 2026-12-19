"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { HirelyMark } from "@/components/hirely-mark";
import { LanguageToggle, useLanguage } from "@/components/language-provider";

type PolicySection = { title: string; paragraphs: string[] };
type PolicyContent = { title: string; intro: string; sections: PolicySection[] };

const policies: Record<"privacy" | "terms", Record<"th" | "en", PolicyContent>> = {
  privacy: {
    th: {
      title: "นโยบายความเป็นส่วนตัว",
      intro: "Hirely ใช้ข้อมูลของคุณเพื่อช่วยเตรียมเรซูเม่และฝึกสัมภาษณ์ หน้านี้อธิบายว่าระบบใช้ข้อมูลอะไรและคุณมีสิทธิใดบ้าง",
      sections: [
        { title: "ข้อมูลที่บันทึก", paragraphs: ["เมื่อสร้างบัญชี ระบบบันทึกชื่อ อีเมล และข้อมูลสำหรับเข้าสู่ระบบ โดยจัดเก็บรหัสผ่านในรูปแบบแฮช หากเข้าสู่ระบบผ่าน Google ระบบใช้ข้อมูลบัญชีที่ Google ส่งมาเพื่อระบุตัวคุณ", "เมื่อวิเคราะห์เรซูเม่ ระบบบันทึกชื่อไฟล์ ข้อความที่อ่านได้จาก PDF รายละเอียดงาน ผลวิเคราะห์ และข้อความแชทสัมภาษณ์ ระบบไม่ได้บันทึกไฟล์ PDF ต้นฉบับ"] },
        { title: "การนำข้อมูลไปใช้", paragraphs: ["ข้อมูลใช้สำหรับจัดการบัญชี เปรียบเทียบเรซูเม่กับรายละเอียดงาน แสดงประวัติ และฝึกสัมภาษณ์ เมื่อใช้การวิเคราะห์หรือแชท ข้อความเรซูเม่ รายละเอียดงาน และข้อความสนทนาที่เกี่ยวข้องจะถูกส่งไปประมวลผลด้วย Ollama บนเครื่องที่รัน Hirely", "การเข้าสู่ระบบผ่าน Google อยู่ภายใต้นโยบายของ Google ด้วย"] },
        { title: "กฎหมายคุ้มครองข้อมูลส่วนบุคคล", paragraphs: ["พระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) กำหนดหลักเกณฑ์เกี่ยวกับการเก็บ ใช้ และเปิดเผยข้อมูลส่วนบุคคล เมื่อกฎหมายนี้ใช้บังคับ การประมวลผลต้องมีฐานทางกฎหมายที่เหมาะสมกับแต่ละวัตถุประสงค์", "โปรดหลีกเลี่ยงการใส่ข้อมูลอ่อนไหวที่ไม่จำเป็น เช่น ข้อมูลสุขภาพ ศาสนา หรือประวัติอาชญากรรมในเรซูเม่หรือแชท เพราะข้อมูลเหล่านี้อาจได้รับความคุ้มครองเพิ่มเติมตามกฎหมาย"] },
        { title: "สิทธิของเจ้าของข้อมูล", paragraphs: ["ภายใต้เงื่อนไขและข้อยกเว้นตามกฎหมาย คุณอาจมีสิทธิขอเข้าถึง รับสำเนา แก้ไข ลบ ระงับการใช้ คัดค้าน หรือขอให้โอนข้อมูลส่วนบุคคล รวมถึงถอนความยินยอมเมื่อการประมวลผลอาศัยความยินยอม ทั้งนี้การถอนความยินยอมไม่กระทบการประมวลผลที่ชอบด้วยกฎหมายก่อนถอน", "คุณอาจร้องเรียนต่อสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคลได้ตามช่องทางของสำนักงาน ขณะนี้ระบบยังไม่มีช่องทางส่งคำขอใช้สิทธิภายในเว็บ"] },
        { title: "การส่งข้อมูลให้ผู้ให้บริการภายนอก", paragraphs: ["การวิเคราะห์และแชทใช้ Ollama ที่รันบนเครื่องเดียวกับ Hirely ส่วน Google อาจได้รับข้อมูลเมื่อคุณเลือกเข้าสู่ระบบผ่าน Google การประมวลผลอาจเกี่ยวข้องกับระบบหรือสถานที่นอกประเทศไทย โดยรายละเอียดสถานที่และมาตรการสำหรับการโอนข้อมูลยังต้องกำหนดก่อนเปิดให้บริการจริง"] },
        { title: "คุกกี้และการจัดเก็บบนเบราว์เซอร์", paragraphs: ["ระบบใช้คุกกี้สำหรับรักษาสถานะการเข้าสู่ระบบ และเก็บการเลือกภาษาในเบราว์เซอร์ คุกกี้เข้าสู่ระบบมีอายุ 30 วัน"] },
        { title: "การเก็บและลบข้อมูล", paragraphs: ["ผลวิเคราะห์และบทสนทนาจะเก็บไว้กับบัญชีจนกว่าจะถูกลบ ขณะนี้ยังไม่ได้กำหนดเวลาลบข้อมูลอัตโนมัติ คุณสามารถลบผลวิเคราะห์จากหน้ารายละเอียดได้ โดยข้อความแชทที่ผูกกับผลนั้นจะถูกลบด้วย", "ขณะนี้ยังไม่มีปุ่มลบบัญชีภายในระบบ และยังต้องกำหนดชื่อและช่องทางติดต่อของผู้ควบคุมข้อมูลส่วนบุคคลก่อนเปิดให้บริการจริง"] },
      ],
    },
    en: {
      title: "Privacy policy",
      intro: "Hirely uses your information to help you prepare your resume and practice interviews. This page explains what the system uses and your privacy rights.",
      sections: [
        { title: "Information stored", paragraphs: ["When you create an account, Hirely stores your name, email, and sign-in information. Passwords are stored as hashes. If you sign in with Google, Hirely uses the account information provided by Google to identify you.", "For an analysis, Hirely stores the file name, text extracted from your PDF, job description, results, and interview chat messages. The original PDF is not stored."] },
        { title: "How information is used", paragraphs: ["Information is used to manage your account, compare your resume with a job description, show your history, and support interview practice. When you use analysis or chat, your resume text, job description, and relevant chat messages are sent to Ollama on the machine running Hirely for processing.", "Google sign-in is also subject to Google's own policies."] },
        { title: "Personal data protection law", paragraphs: ["Thailand's Personal Data Protection Act B.E. 2562 (PDPA) sets rules for collecting, using, and disclosing personal data. Where it applies, each processing purpose must have an appropriate legal basis.", "Avoid including unnecessary sensitive information, such as health, religion, or criminal history, in your resume or chat. Such information may receive additional protection under the law."] },
        { title: "Your rights", paragraphs: ["Subject to legal conditions and exceptions, you may have rights to access, obtain a copy of, correct, delete, restrict, object to, or request transfer of your personal data. Where processing relies on consent, you may also withdraw consent; this does not affect lawful processing before withdrawal.", "You may also complain to Thailand's Personal Data Protection Committee through its available channels. The website does not currently provide an in-app channel to submit rights requests."] },
        { title: "External providers", paragraphs: ["Analysis and chat use Ollama on the machine running Hirely. Google may receive information when you choose Google sign-in. Processing may involve systems or locations outside Thailand; the destinations and safeguards for any transfers must be determined before public launch."] },
        { title: "Cookies and browser storage", paragraphs: ["Hirely uses a cookie to keep you signed in and browser storage to remember your language choice. The sign-in cookie lasts 30 days."] },
        { title: "Retention and deletion", paragraphs: ["Analyses and conversations are kept with your account until deleted. There is currently no automatic deletion schedule. You can delete an analysis from its detail page; its associated chat messages are deleted too.", "There is currently no in-app option to delete an account. The data controller's identity and contact details must be determined before public launch."] },
      ],
    },
  },
  terms: {
    th: {
      title: "ข้อกำหนดการใช้งาน",
      intro: "เงื่อนไขเหล่านี้ช่วยให้คุณเข้าใจวิธีใช้ Hirely และขอบเขตของคำแนะนำก่อนเริ่มต้น",
      sections: [
        { title: "การใช้บริการ", paragraphs: ["Hirely ช่วยเปรียบเทียบเรซูเม่กับรายละเอียดงาน ให้คำแนะนำ และฝึกตอบคำถามสัมภาษณ์ ผู้ใช้ต้องเข้าสู่ระบบก่อนสร้างและบันทึกผลวิเคราะห์"] },
        { title: "ข้อมูลและบัญชีของคุณ", paragraphs: ["โปรดใช้ข้อมูลที่คุณมีสิทธิ์นำมาประมวลผล และตรวจสอบข้อมูลก่อนอัปโหลด คุณเป็นผู้รับผิดชอบในการรักษารหัสผ่านและการใช้งานบัญชีของคุณ"] },
        { title: "ผลวิเคราะห์และคำแนะนำ", paragraphs: ["คะแนนและคำแนะนำเป็นผลประเมินเพื่อช่วยเตรียมตัว ไม่ได้รับประกันว่าจะผ่านการคัดเลือกหรือได้รับงาน โปรดตรวจสอบความถูกต้องและใช้เฉพาะประสบการณ์หรือผลงานที่เป็นจริงก่อนนำไปสมัครงาน"] },
        { title: "ข้อจำกัดการใช้งาน", paragraphs: ["เรซูเม่ต้องเป็น PDF ที่มีข้อความเลือกได้ ขนาดไม่เกิน 5 MiB และไม่เกิน 10 หน้า รายละเอียดงานต้องมีความยาว 50–20,000 ตัวอักษร ปัจจุบันจำกัดการวิเคราะห์ 5 ครั้งต่อบัญชีต่อวัน ข้อความรวมสำหรับโมเดลมีขีดจำกัดเพิ่มเติม", "การวิเคราะห์และแชทขึ้นอยู่กับความพร้อมของ Ollama และโมเดลบนเครื่อง จึงอาจใช้งานไม่ได้ในบางช่วง"] },
        { title: "ข้อมูลส่วนบุคคล", paragraphs: ["การจัดเก็บและการส่งข้อมูลเพื่อประมวลผลอธิบายไว้ในหน้าความเป็นส่วนตัว"] },
      ],
    },
    en: {
      title: "Terms of use",
      intro: "These terms explain how to use Hirely and what to expect from its suggestions.",
      sections: [
        { title: "Using the service", paragraphs: ["Hirely helps you compare a resume with a job description, review suggestions, and practice interview questions. You must sign in to create and save an analysis."] },
        { title: "Your information and account", paragraphs: ["Only submit information you have the right to process, and review it before uploading. You are responsible for keeping your password secure and for use of your account."] },
        { title: "Analysis and suggestions", paragraphs: ["Scores and suggestions are estimates to help you prepare; they do not guarantee an interview or a job. Check the output for accuracy and include only genuine experience and achievements in your applications."] },
        { title: "Usage limits", paragraphs: ["Resumes must be PDFs with selectable text, no larger than 5 MiB and no longer than 10 pages. Job descriptions must be 50–20,000 characters. Analysis is currently limited to five attempts per account per day. The model also has a combined text limit.", "Analysis and chat depend on Ollama and the local model being available, so they may be unavailable at times."] },
        { title: "Personal information", paragraphs: ["The Privacy page explains how information is stored and sent for processing."] },
      ],
    },
  },
};

export function PolicyPage({ type }: { type: "privacy" | "terms" }) {
  const { language, t } = useLanguage();
  const content = policies[type][language];

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-outline bg-surface px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink">
            <span className="flex size-9 items-center justify-center rounded-xl bg-ink text-on-primary"><HirelyMark className="size-5" /></span>
            <span className="text-title-md font-bold">Hirely</span>
          </Link>
          <LanguageToggle />
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
        <Link href="/" className="inline-flex items-center gap-2 rounded text-body-sm text-on-surface-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"><ArrowLeft className="size-4" aria-hidden />{language === "th" ? "กลับหน้าแรก" : "Back to home"}</Link>
        <article className="mt-6 rounded-xl border border-outline bg-surface p-6 shadow-sm sm:p-10">
          <h1 className="text-headline-lg-mobile text-on-surface md:text-headline-lg">{content.title}</h1>
          <p className="mt-3 text-body-md text-on-surface-variant">{content.intro}</p>
          {type === "privacy" && (
            <p className="mt-4 rounded-lg border border-outline bg-surface-subtle p-3 text-body-sm text-on-surface-variant">
              {language === "th" ? "ร่างนโยบาย: ยังต้องระบุผู้ควบคุมข้อมูล ช่องทางติดต่อ ฐานทางกฎหมาย และรายละเอียดการโอนข้อมูลก่อนเปิดให้บริการจริง" : "Draft policy: the data controller, contact details, legal bases, and transfer details must be specified before public launch."}
            </p>
          )}
          <div className="mt-8 flex flex-col gap-7">
            {content.sections.map(section => (
              <section key={section.title}>
                <h2 className="text-headline-sm text-on-surface">{section.title}</h2>
                {section.paragraphs.map(paragraph => <p key={paragraph} className="mt-2 text-body-md text-on-surface-variant">{paragraph}</p>)}
              </section>
            ))}
          </div>
          {type === "privacy" && (
            <p className="mt-8 text-body-sm text-on-surface-variant">
              {language === "th" ? "ข้อมูลและช่องทางร้องเรียน: " : "Information and complaints: "}
              <a href="https://complaint.pdpc.or.th/" className="rounded text-ai-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-accent">{language === "th" ? "สำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล" : "Office of the Personal Data Protection Committee"}</a>
            </p>
          )}
          <div className="mt-8 border-t border-outline pt-6 text-body-sm text-on-surface-variant">
            <Link href={type === "privacy" ? "/terms" : "/privacy"} className="rounded text-ai-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ai-accent">{t(type === "privacy" ? "Terms" : "Privacy")}</Link>
          </div>
        </article>
      </main>
    </div>
  );
}
