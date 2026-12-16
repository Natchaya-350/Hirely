"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";

export type Language = "en" | "th";

const translations: Record<string, string> = {
  "Features": "ฟีเจอร์",
  "How it Works": "วิธีใช้งาน",
  "Try Demo": "ลองใช้งาน",
  "Sign In": "เข้าสู่ระบบ",
  "Get Hired Faster with AI Resume Insights &amp; Mock Interviews": "เพิ่มโอกาสได้งานด้วยการวิเคราะห์เรซูเม่และฝึกสัมภาษณ์ด้วย AI",
  "Benchmark your resume against any job description in seconds, rewrite weak bullet points with measurable impact, and rehearse live technical interviews tailored to your background.": "เปรียบเทียบเรซูเม่กับรายละเอียดงานได้ในไม่กี่วินาที ปรับประโยคผลงานให้เห็นผลลัพธ์ชัดเจน และฝึกสัมภาษณ์ด้านเทคนิคให้ตรงกับประสบการณ์ของคุณ",
  "Analyze My Resume": "วิเคราะห์เรซูเม่",
  "Try Sample Resume": "ลองดูเรซูเม่ตัวอย่าง",
  "Live Preview": "ตัวอย่าง",
  "ATS Match Score": "คะแนนความตรงกับงาน",
  "Strong Fit": "เหมาะกับงานมาก",
  "Ready for Senior Front-end screen": "พร้อมสมัครตำแหน่ง Senior Front-end",
  "Keyword Gap Analysis": "วิเคราะห์คำสำคัญที่ยังขาด",
  "14 matched · 4 missing": "ตรงกัน 14 คำ · ขาด 4 คำ",
  "How it works": "วิธีใช้งาน",
  "From raw PDF to interview-ready in three focused steps.": "เตรียมเรซูเม่ให้พร้อมสัมภาษณ์ได้ใน 3 ขั้นตอน",
  "Upload PDF &amp; JD": "อัปโหลด PDF และรายละเอียดงาน",
  "Drop your current resume PDF and paste the target job description to establish an exact role benchmark.": "อัปโหลดเรซูเม่ PDF แล้ววางรายละเอียดงาน เพื่อใช้เปรียบเทียบกับตำแหน่งที่ต้องการ",
  "Get Match Score &amp; Rewrites": "ดูคะแนนและปรับเรซูเม่",
  "Inspect missing ATS keywords and copy quantified, recruiter-ready bullet rewrites in one click.": "ดูคำสำคัญที่ยังขาด แล้วคัดลอกประโยคผลงานที่ปรับให้พร้อมสำหรับผู้สรรหาได้ในคลิกเดียว",
  "Practice Live Mock Interview": "ฝึกสัมภาษณ์จำลอง",
  "Answer tailored technical questions by voice or text with an AI interviewer grounded in your actual projects.": "ตอบคำถามด้านเทคนิคผ่านเสียงหรือข้อความ โดย AI จะอ้างอิงจากโปรเจกต์และประสบการณ์ของคุณ",
  "Built for high-signal job searches": "เครื่องมือช่วยให้การสมัครงานตรงจุด",
  "Every tool is calibrated to help you pass automated screens and technical loops.": "ทุกเครื่องมือออกแบบมาเพื่อช่วยให้เรซูเม่ผ่านการคัดกรองและเตรียมพร้อมสำหรับสัมภาษณ์ด้านเทคนิค",
  "ATS Keyword Matching": "จับคู่คำสำคัญ ATS",
  "Side-by-side skill extraction highlights matched competencies in emerald and critical gaps in rose.": "เปรียบเทียบทักษะที่ตรงกับงานและคำสำคัญที่ยังขาดได้ในมุมมองเดียว",
  "Impact Bullet Rewriter": "ปรับประโยคผลงาน",
  "Transform passive task descriptions into outcome-driven engineering bullets with concrete metrics.": "เปลี่ยนคำบรรยายหน้าที่ให้เป็นผลงานที่ชัดเจน พร้อมตัวเลขที่วัดผลได้",
  "Voice-Enabled AI Interviewer": "ฝึกสัมภาษณ์ด้วยเสียงและ AI",
  "Practice realistic follow-up probes on your architecture choices with instant voice-to-text transcription.": "ฝึกตอบคำถามต่อยอดเกี่ยวกับการออกแบบระบบ พร้อมแปลงเสียงพูดเป็นข้อความ",
  "Privacy": "ความเป็นส่วนตัว",
  "Terms": "ข้อกำหนด",
  "Welcome back to": "ยินดีต้อนรับกลับสู่",
  "Sign in to access your resume analyses and mock interviews.": "เข้าสู่ระบบเพื่อดูผลวิเคราะห์เรซูเม่และการฝึกสัมภาษณ์",
  "Continue with Google": "ดำเนินการต่อด้วย Google",
  "Continue with GitHub": "ดำเนินการต่อด้วย GitHub",
  "or": "หรือ",
  "Continue as Guest (Try Demo Mode)": "เข้าใช้งานแบบผู้เยี่ยมชม",
  "Upload your resume PDF and paste the target job description to calculate your ATS match score and unlock tailored mock interviews.": "อัปโหลดเรซูเม่ PDF และวางรายละเอียดงาน เพื่อคำนวณคะแนนความตรงกับงานและฝึกสัมภาษณ์ให้เหมาะกับตำแหน่ง",
  "Resume PDF": "เรซูเม่ PDF",
  "Replace PDF": "เปลี่ยนไฟล์ PDF",
  "Target Job Title": "ชื่อตำแหน่งงาน",
  "Job Description (JD)": "รายละเอียดงาน (JD)",
  "Paste full responsibilities &amp; qualifications": "วางหน้าที่และคุณสมบัติของตำแหน่งงาน",
  "Demo only. Files stay on your device. Analysis uses a sample resume and job description.": "โหมดตัวอย่าง ไฟล์จะอยู่บนอุปกรณ์ของคุณ การวิเคราะห์ใช้เรซูเม่และรายละเอียดงานตัวอย่าง",
  "Analyze Resume with AI": "วิเคราะห์เรซูเม่ด้วย AI",
  "New Analysis": "วิเคราะห์รายการใหม่",
  "Recent Evaluations": "รายการวิเคราะห์ล่าสุด",
  "Product Engineer": "วิศวกรผลิตภัณฑ์",
  "Full-Stack SWE": "นักพัฒนาซอฟต์แวร์ Full-Stack",
  "UI Systems Engineer": "วิศวกรระบบ UI",
  "Maya Chen · Demo": "Maya Chen · ตัวอย่าง",
  "Overall Compatibility": "ความเข้ากันโดยรวม",
  "Strong Match": "ตรงกับงานมาก",
  "84 / 100 Match Score": "คะแนนความตรงกับงาน 84 / 100",
  "12 Matched · 4 Missing": "ตรงกัน 12 คำ · ขาด 4 คำ",
  "Matched Skills": "ทักษะที่ตรงกัน",
  "Missing Keywords": "คำสำคัญที่ยังขาด",
  "AI Bullet-Point Rewriter": "AI ช่วยปรับประโยคผลงาน",
  "High-impact rewrites calibrated to the job description&#39;s engineering metrics.": "ปรับประโยคให้เน้นผลลัพธ์และตัวชี้วัดตามรายละเอียดงาน",
  "2 Suggested Upgrades": "คำแนะนำ 2 รายการ",
  "Original": "ต้นฉบับ",
  "Built reusable React components for the internal dashboard and fixed styling issues across pages.": "สร้างคอมโพเนนต์ React ที่นำกลับมาใช้ได้สำหรับแดชบอร์ด และแก้ปัญหารูปแบบในหลายหน้า",
  "AI Improved": "เวอร์ชันปรับปรุงด้วย AI",
  "Helped improve page loading speed on the customer portal using Next.js.": "ปรับการโหลดหน้าเว็บพอร์ทัลลูกค้าด้วย Next.js ลดเวลาแสดงผลหน้าแรกลง 65% และเพิ่มคะแนน Core Web Vitals เป็น 98/100",
  "Copied!": "คัดลอกแล้ว",
  "Copy failed": "คัดลอกไม่สำเร็จ",
  "Copy": "คัดลอก",
  "1. Resume Insights": "1. ผลวิเคราะห์เรซูเม่",
  "2. AI Mock Interview": "2. ฝึกสัมภาษณ์ด้วย AI",
  "End &amp; Grade Interview": "จบและประเมินการสัมภาษณ์",
  "AI Interviewer · Senior Front-end Developer": "ผู้สัมภาษณ์ AI · Senior Front-end Developer",
  "Hi Maya! I reviewed your resume and noticed you built a modular React &amp; TypeScript component library for an internal dashboard. How did you structure your component APIs to prevent breaking changes across teams?": "สวัสดี Maya! จากเรซูเม่ คุณเคยสร้างไลบรารีคอมโพเนนต์ด้วย React และ TypeScript สำหรับแดชบอร์ด คุณออกแบบ API ของคอมโพเนนต์อย่างไรเพื่อป้องกันการเปลี่ยนแปลงที่กระทบทีมอื่น?",
  "You · 02:14": "คุณ · 02:14",
  "We enforced strict TypeScript discriminated unions for variant props, kept internal DOM structure private, and used Storybook visual snapshots in CI before publishing any minor release.": "เราใช้ discriminated unions ของ TypeScript เพื่อกำหนด props ของแต่ละรูปแบบ ซ่อนโครงสร้าง DOM ภายใน และตรวจภาพจาก Storybook ใน CI ก่อนเผยแพร่ทุกครั้ง",
  "AI Interviewer · Follow-up": "ผู้สัมภาษณ์ AI · คำถามต่อยอด",
  "Great approach. On your Next.js customer portal, how did you diagnose and reduce Largest Contentful Paint without hurting client-side interactivity?": "เป็นแนวทางที่ดี แล้วในพอร์ทัลลูกค้าที่ใช้ Next.js คุณวิเคราะห์และลด Largest Contentful Paint อย่างไร โดยยังคงการโต้ตอบบนหน้าเว็บไว้?",
  "Send": "ส่ง",
  "Listening…": "กำลังฟัง…",
  "Voice input is unavailable in this browser.": "เบราว์เซอร์นี้ไม่รองรับการป้อนข้อมูลด้วยเสียง",
  "Voice input failed. Check microphone access.": "รับเสียงไม่สำเร็จ โปรดตรวจสอบสิทธิ์การใช้ไมโครโฟน",
  "Demo complete. Live grading is unavailable.": "จบการฝึกตัวอย่างแล้ว ระบบประเมินผลยังไม่พร้อมใช้งาน",
  "Practice mode · Responses stay on this page. AI replies and grading are unavailable.": "โหมดฝึกซ้อม คำตอบจะแสดงบนหน้านี้ โดยยังไม่มีการตอบกลับหรือประเมินผลจาก AI",
  "Type your answer or tap the mic to speak...": "พิมพ์คำตอบหรือกดไมโครโฟนเพื่อพูด...",
  "Your interview response": "คำตอบสัมภาษณ์ของคุณ",
  "Record voice response": "บันทึกคำตอบด้วยเสียง",
  "Send response": "ส่งคำตอบ",
  "No file selected": "ยังไม่ได้เลือกไฟล์",
  "Choose a resume PDF to start.": "เลือกไฟล์เรซูเม่ PDF เพื่อเริ่มต้น",
  "Analyzing resume...": "กำลังวิเคราะห์เรซูเม่...",
  "Analysis could not be completed. Please try again later.": "วิเคราะห์ไม่สำเร็จ กรุณาลองอีกครั้งภายหลัง",
  "AI analysis is not configured. Add GOOGLE_GENERATIVE_AI_API_KEY to .env.": "ยังไม่ได้ตั้งค่าระบบวิเคราะห์ AI โปรดเพิ่ม GOOGLE_GENERATIVE_AI_API_KEY ในไฟล์ .env",
  "Choose a valid PDF and enter a job title and description.": "โปรดเลือกไฟล์ PDF ที่ถูกต้อง และกรอกชื่อตำแหน่งพร้อมรายละเอียดงาน",
  "This browser has reached its limit of 5 analyses for today.": "เบราว์เซอร์นี้วิเคราะห์ครบ 5 ครั้งสำหรับวันนี้แล้ว",
  "Loading analysis history...": "กำลังโหลดประวัติการวิเคราะห์...",
  "No saved analyses yet.": "ยังไม่มีประวัติการวิเคราะห์",
  "Could not load analysis history.": "โหลดประวัติการวิเคราะห์ไม่สำเร็จ",
  "Loading analysis...": "กำลังโหลดผลวิเคราะห์...",
  "Analysis not found.": "ไม่พบผลวิเคราะห์นี้",
  "Could not load this analysis.": "โหลดผลวิเคราะห์ไม่สำเร็จ",
  "Delete this analysis? This also deletes the stored resume text.": "ต้องการลบผลวิเคราะห์นี้หรือไม่? ระบบจะลบข้อความเรซูเม่ที่บันทึกไว้ด้วย",
  "Delete analysis": "ลบผลวิเคราะห์",
  "Back to history": "กลับไปประวัติ",
  "Created": "วันที่วิเคราะห์",
  "Rewritten bullet points": "ประโยคผลงานที่แนะนำ",
  "Before": "ก่อนปรับ",
  "After": "หลังปรับ",
  "This browser can only access analyses created here.": "เบราว์เซอร์นี้ดูได้เฉพาะผลวิเคราะห์ที่สร้างจากที่นี่",
  "Database is unavailable. Start PostgreSQL and apply migrations.": "เชื่อมต่อฐานข้อมูลไม่ได้ โปรดเปิด PostgreSQL และใช้ migration",
  "Request origin could not be verified.": "ตรวจสอบต้นทางของคำขอไม่ได้",
  "The uploaded form could not be read.": "อ่านข้อมูลแบบฟอร์มที่ส่งมาไม่ได้",
  "The analysis service returned an invalid result.": "ระบบวิเคราะห์ส่งผลลัพธ์ที่ไม่ถูกต้อง",
  "Could not read the uploaded PDF.": "อ่านไฟล์ PDF ไม่สำเร็จ",
  "Upload could not be completed.": "อัปโหลดไม่สำเร็จ",
  "Guest session": "เซสชันผู้เยี่ยมชม",
  "This browser only": "เฉพาะเบราว์เซอร์นี้",
  "Analyses are available for 30 days after your last visit.": "ดูผลวิเคราะห์ได้ 30 วันหลังเข้าใช้งานครั้งล่าสุด",
  "Extracted resume text and the job description are sent to Google Gemini. The file name, extracted text, and analysis are saved in this browser's history.": "ระบบจะส่งข้อความที่อ่านได้จากเรซูเม่และรายละเอียดงานไปยัง Google Gemini ส่วนชื่อไฟล์ ข้อความที่อ่านได้ และผลวิเคราะห์จะบันทึกไว้ในประวัติของเบราว์เซอร์นี้",
  "I agree to send the extracted resume text and job description to Google Gemini, and save the resume text and result in this browser session.": "ฉันยินยอมส่งข้อความที่อ่านได้จากเรซูเม่และรายละเอียดงานไปยัง Google Gemini และบันทึกข้อความเรซูเม่กับผลวิเคราะห์ไว้ในเซสชันของเบราว์เซอร์นี้",
  "Please agree before starting the analysis.": "โปรดยินยอมก่อนเริ่มการวิเคราะห์",
  "Choose a nonempty PDF up to 5 MiB with a valid filename.": "โปรดเลือกไฟล์ PDF ที่ไม่ว่าง ขนาดไม่เกิน 5 MiB และใช้ชื่อไฟล์ที่ถูกต้อง",
  "Invalid PDF header.": "ไฟล์นี้ไม่ใช่ PDF ที่ถูกต้อง",
  "Use a resume of at most 10 pages.": "เรซูเม่ต้องมีไม่เกิน 10 หน้า",
  "Use a PDF with selectable text.": "โปรดใช้ PDF ที่เลือกและคัดลอกข้อความได้",
  "Resume exceeds 50,000 characters.": "ข้อความในเรซูเม่ยาวเกิน 50,000 ตัวอักษร",
  "Could not read the PDF. Check for damage or password protection.": "อ่าน PDF ไม่สำเร็จ โปรดตรวจสอบว่าไฟล์เสียหายหรือติดรหัสผ่านหรือไม่",
  "Saved analysis has invalid data.": "ข้อมูลผลวิเคราะห์ที่บันทึกไว้ไม่ถูกต้อง",
  "Could not delete this analysis.": "ลบผลวิเคราะห์ไม่สำเร็จ",
  "Switch language": "เปลี่ยนภาษา",
  "Language": "ภาษา",
  "Primary": "เมนูหลัก",
  "Past evaluations": "ผลประเมินที่ผ่านมา",
  "Evaluation views": "มุมมองผลการประเมิน",
  "Start New Resume Analysis": "เริ่มวิเคราะห์เรซูเม่",
  "Choose a valid PDF up to 5 MiB.": "โปรดเลือกไฟล์ PDF ที่ถูกต้อง ขนาดไม่เกิน 5 MiB",
  "Selected": "เลือกแล้ว",
  "Uploaded": "อัปโหลดแล้ว",
  "Local only": "จัดเก็บในอุปกรณ์นี้",
  "Ready for parsing": "พร้อมอ่านข้อมูล",
  "Paste the job description here...": "วางรายละเอียดงานที่นี่...",
  "e.g. Senior Front-end Developer": "เช่น Senior Front-end Developer",
  "Strong React, TypeScript, and UI engineering alignment. Adding GraphQL exposure and quantified performance metrics will push your profile above 92%.": "ทักษะ React, TypeScript และการพัฒนา UI ตรงกับตำแหน่งนี้ การเพิ่มประสบการณ์ GraphQL และตัวเลขผลงานด้านประสิทธิภาพจะช่วยเพิ่มคะแนนให้เกิน 92%",
  "Front-end Developer Intern": "นักพัฒนา Front-end ฝึกงาน",
  "Senior Front-end Developer": "นักพัฒนา Front-end อาวุโส",
  "Analyze resume insights": "ผลวิเคราะห์เรซูเม่",
  "Current language": "ภาษาปัจจุบัน",
  "ATS keyword gap": "คำสำคัญ ATS ที่ยังขาด",
  "Tailored rewrites": "ประโยคแนะนำที่ปรับให้เหมาะกับงาน",
  "Architected a modular React & TypeScript component library documented in Storybook, reducing UI regression bugs by 38% across 4 product squads.": "ออกแบบไลบรารีคอมโพเนนต์ React และ TypeScript พร้อมเอกสาร Storybook ลดบั๊ก UI หลังการเปลี่ยนแปลงลง 38% ใน 4 ทีมผลิตภัณฑ์",
  "Optimized Next.js code-splitting and image delivery, cutting Largest Contentful Paint (LCP) from 3.4s to 1.2s and lifting Core Web Vitals to 98/100.": "ปรับ code splitting และการส่งภาพของ Next.js ลด Largest Contentful Paint (LCP) จาก 3.4 วินาทีเหลือ 1.2 วินาที และเพิ่มคะแนน Core Web Vitals เป็น 98/100",
  "88%": "88%",
  "76%": "76%",
  "91%": "91%",
  "84%": "84%",
  "OAuth unavailable in demo mode": "ระบบ OAuth ยังไม่เปิดใช้งานในโหมดตัวอย่าง",
};

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (english: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function subscribeToLanguage(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("hirely-language-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("hirely-language-change", onChange);
  };
}

function getLanguageSnapshot(): Language {
  const saved = window.localStorage.getItem("hirely-language");
  return saved === "th" ? "th" : "en";
}

function getServerLanguageSnapshot(): Language {
  return "en";
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(
    subscribeToLanguage,
    getLanguageSnapshot,
    getServerLanguageSnapshot,
  );

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === "th"
      ? "Hirely — วิเคราะห์เรซูเม่และฝึกสัมภาษณ์ด้วย AI"
      : "Hirely — AI Resume Analyzer & Mock Interview Platform";
    document.querySelector('meta[name="description"]')?.setAttribute(
      "content",
      language === "th"
        ? "เปรียบเทียบเรซูเม่กับรายละเอียดงานและฝึกสัมภาษณ์ด้วย AI"
        : "Compare your resume with a job description and practice interviewing.",
    );
  }, [language]);

  function setLanguage(next: Language) {
    window.localStorage.setItem("hirely-language", next);
    window.dispatchEvent(new Event("hirely-language-change"));
  }

  function t(english: string) {
    return language === "th" ? translations[english] ?? english : english.replaceAll("&amp;", "&").replaceAll("&#39;", "'");
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}

export function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div className="inline-flex items-center rounded-lg border border-outline bg-surface p-1" role="group" aria-label={t("Language")}>
      <button
        type="button"
        onClick={() => setLanguage("th")}
        aria-pressed={language === "th"}
        className={language === "th" ? "rounded-md bg-ink px-2.5 py-1 text-label-sm text-on-primary" : "rounded-md px-2.5 py-1 text-label-sm text-on-surface-variant hover:bg-surface-subtle"}
      >
        ไทย
      </button>
      <button
        type="button"
        onClick={() => setLanguage("en")}
        aria-pressed={language === "en"}
        className={language === "en" ? "rounded-md bg-ink px-2.5 py-1 text-label-sm text-on-primary" : "rounded-md px-2.5 py-1 text-label-sm text-on-surface-variant hover:bg-surface-subtle"}
      >
        EN
      </button>
    </div>
  );
}
