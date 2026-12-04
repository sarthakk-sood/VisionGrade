import { ArrowDown, ArrowRight, ClipboardCheck, FileText, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/common/Button';
import Navbar from '../components/layout/Navbar';
import { getActiveToken } from '../utils/authToken';

const workflows = [
  {
    name: 'Question Paper Generation',
    icon: FileText,
    description: 'Prepare a question paper and the answer key used to score it.',
    action: 'Generate a paper',
    to: '/module1/exam-details',
    steps: [
      ['Set up the exam', 'Enter the exam details and upload your syllabus or course materials.'],
      ['Set topic weights', 'Review detected topics and assign marks across them.'],
      ['Generate and review questions', 'Configure the question types, generate a draft, and edit or approve the questions.'],
      ['Finalize the answer key and export', 'Review and approve each model answer and its marking criteria, then finalize the exam and download the paper and key.'],
    ],
  },
  {
    name: 'Answer Sheet Evaluation',
    icon: ClipboardCheck,
    description: 'Score student work against the answer key from a finalized exam.',
    action: 'Evaluate answer sheets',
    to: '/module2/upload',
    steps: [
      ['Select a finalized exam', 'Choose the exam session that matches the answer sheets.'],
      ['Upload an answer sheet', 'Add a PDF or image and confirm the student details.'],
      ['Review and score', 'Check the uploaded sheet against the answer key, then select Score this student.'],
      ['Review results and export', 'Check feedback, adjust marks where needed, and download evaluated sheets or the class report.'],
    ],
  },
];

export default function LandingPage() {
  const isSignedIn = Boolean(getActiveToken());

  return (
    <div className="page-shell">
      {isSignedIn ? <Navbar /> : (
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <Link to="/" className="flex items-center gap-2.5 text-sm font-black text-slate-900">
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              VisionGrade
            </Link>
            <nav aria-label="Account" className="flex items-center gap-2">
              <Button to="/login" size="sm" variant="ghost" className="px-2 sm:px-4">Sign in</Button>
              <Button to="/register" size="sm" className="px-2 sm:px-4">Create account</Button>
            </nav>
          </div>
        </header>
      )}

      <main>
        <section aria-labelledby="home-heading" className="border-b border-blue-100 bg-gradient-to-br from-blue-50 via-white to-slate-50">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <h1 id="home-heading" className="max-w-3xl text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
              Create question papers and <span className="text-gradient">grade answer sheets</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Turn course materials into a question paper, approve its marking scheme, and use it to evaluate student work.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href="#how-to-use" icon={<ArrowDown className="h-4 w-4" aria-hidden="true" />}>How to use VisionGrade</Button>
              {isSignedIn && <Button to="/dashboard" variant="secondary">Open Dashboard</Button>}
            </div>
          </div>
        </section>

        <section id="how-to-use" aria-labelledby="guide-heading" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <h2 id="guide-heading" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">How to use VisionGrade</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {workflows.map(({ name, icon: Icon, description, steps, action, to }) => (
              <article key={name} className="surface-panel flex flex-col p-5 sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 sm:text-xl">{name}</h3>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>

                <ol className="mt-5 list-decimal space-y-4 border-t border-slate-200 pl-6 pt-5 marker:font-semibold marker:text-blue-700">
                  {steps.map(([title, detail]) => (
                    <li key={title} className="pl-1 text-sm leading-6">
                      <h4 className="font-semibold text-slate-900">{title}</h4>
                      <p className="text-slate-600">{detail}</p>
                    </li>
                  ))}
                </ol>

                {isSignedIn && (
                  <div className="mt-auto pt-6">
                    <Button to={to} variant="secondary" icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>{action}</Button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
