import { Link } from 'react-router-dom';
import {
  Leaf, ArrowRight, UtensilsCrossed, Building2, Truck,
  ShieldCheck, TrendingUp, Heart, Users, Package,
} from 'lucide-react';

const stats = [
  { label: 'Meals Rescued',    value: '12,000+', icon: UtensilsCrossed },
  { label: 'Active Donors',    value: '350+',    icon: Building2 },
  { label: 'NGO Partners',     value: '80+',     icon: Heart },
  { label: 'Volunteers',       value: '200+',    icon: Truck },
];

const steps = [
  {
    step: '01', title: 'Donor Posts Surplus Food',
    desc: 'Restaurants, hotels, and event organisers list surplus food with quantity, photos, and pickup time.',
    color: 'bg-green-50 border-green-200',
  },
  {
    step: '02', title: 'NGO Requests Food',
    desc: 'Verified NGOs browse available listings and send a pickup request to the donor.',
    color: 'bg-blue-50 border-blue-200',
  },
  {
    step: '03', title: 'Donor Approves',
    desc: 'The donor reviews the request and approves, triggering a volunteer pickup task.',
    color: 'bg-orange-50 border-orange-200',
  },
  {
    step: '04', title: 'Volunteer Delivers',
    desc: 'A nearby volunteer accepts the task, picks up the food, and delivers it to the NGO.',
    color: 'bg-purple-50 border-purple-200',
  },
];

const roles = [
  {
    icon: Building2, title: 'Food Donor',
    desc: 'List your surplus food in minutes. Manage requests and track impact.',
    cta: 'Register as Donor', path: '/register?role=donor', color: 'text-green-600 bg-green-50',
  },
  {
    icon: Heart, title: 'NGO / Charity',
    desc: 'Find nearby food donations and request them for your community.',
    cta: 'Register as NGO', path: '/register?role=ngo', color: 'text-blue-600 bg-blue-50',
  },
  {
    icon: Truck, title: 'Volunteer',
    desc: 'Accept pickup assignments and make deliveries on your schedule.',
    cta: 'Register as Volunteer', path: '/register?role=volunteer', color: 'text-orange-600 bg-orange-50',
  },
];

export default function LandingPage() {
  return (
    <div>
      {/* ── Hero ── */}
      <section className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 text-white overflow-hidden relative">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent-400 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6 text-sm font-medium">
              <Leaf className="w-4 h-4 text-green-300" />
              Smart Food Rescue Platform
            </div>
            <h1 className="text-5xl sm:text-6xl font-extrabold leading-tight">
              Saving Food,<br />
              <span className="text-accent-300">Serving Lives.</span>
            </h1>
            <p className="mt-6 text-xl text-primary-100 max-w-2xl leading-relaxed">
              RePlate connects surplus food from restaurants and events with NGOs and volunteers
              to redistribute it before it goes to waste.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 bg-white text-primary-700 font-semibold px-6 py-3 rounded-xl hover:bg-primary-50 transition-colors"
              >
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/browse"
                className="inline-flex items-center gap-2 border border-white/30 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors"
              >
                Browse Donations
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="bg-white py-12 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-50 rounded-xl mb-3">
                  <s.icon className="w-6 h-6 text-primary-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900">{s.value}</div>
                <div className="text-sm text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900">How RePlate Works</h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">
              A simple four-step flow from donation to delivery.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step) => (
              <div key={step.step} className={`rounded-2xl border p-6 ${step.color}`}>
                <div className="text-3xl font-black text-gray-200 mb-4">{step.step}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Roles ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900">Join as Who You Are</h2>
            <p className="text-gray-500 mt-3">
              Every role matters in the food rescue chain.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {roles.map((r) => (
              <div key={r.title} className="card p-8 hover:shadow-card-hover transition-shadow text-center">
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5 ${r.color}`}>
                  <r.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{r.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed mb-6">{r.desc}</p>
                <Link to={r.path} className="btn-primary inline-block text-sm py-2.5 px-5">
                  {r.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 bg-primary-700 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Make a Difference?</h2>
          <p className="text-primary-200 text-lg mb-8 max-w-xl mx-auto">
            Join thousands of donors, NGOs, and volunteers already saving food and feeding communities.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold px-8 py-4 rounded-xl hover:bg-primary-50 transition-colors text-lg"
          >
            Start Today <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
