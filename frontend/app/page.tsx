"use client";
import { useState, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowRight,
  CodeXml,
  ShieldCheck,
  Layers3,
  Cloud,
  Menu,
  X,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Sculpture from "@/components/sculpture";

const links = ["Inicio", "Servicios", "Nosotros", "Proceso"];
const services = [
  {
    icon: CodeXml,
    title: "Desarrollo de software",
    text: "Aplicaciones web y sistemas a medida que simplifican tus operaciones.",
    detail:
      "Diseñamos interfaces, construimos APIs y conectamos tus herramientas. Podemos empezar por una primera versión para validar tu idea con usuarios reales.",
  },
  {
    icon: Layers3,
    title: "Consultoría TI",
    text: "Una ruta clara para elegir tecnología y priorizar inversiones.",
    detail:
      "Revisamos procesos, costos y sistemas existentes junto con tu equipo. Entregamos un plan de mejoras ordenado por impacto, esfuerzo y dependencias.",
  },
  {
    icon: ShieldCheck,
    title: "Ciberseguridad",
    text: "Protección para tus aplicaciones, datos y accesos.",
    detail:
      "Revisamos permisos, configuraciones y copias de seguridad. Definimos controles y procedimientos de respuesta para reducir los riesgos de tu operación.",
  },
  {
    icon: Cloud,
    title: "Infraestructura cloud",
    text: "Entornos en la nube preparados para crecer con tu negocio.",
    detail:
      "Planificamos migraciones, automatizamos despliegues y configuramos monitoreo para que tu equipo tenga visibilidad del rendimiento y los costos.",
  },
];
function Logo() {
  return (
    <a
      href="#inicio"
      className="logo"
      aria-label="Smart.tsx Technologies, inicio"
    >
      <svg viewBox="0 0 80 64" width="58" aria-hidden>
        <path
          d="M21 13 4 32l17 19M47 4 33 60M59 13l17 19-17 19"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        smart<b>.tsx</b>
        <small>TECHNOLOGIES</small>
      </span>
    </a>
  );
}
function Contact() {
  const [status, set] = useState("idle");
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    set("pending");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      set(
        r.ok
          ? "done"
          : r.status === 429
            ? "limit"
            : r.status === 400
              ? "invalid"
              : "error",
      );
    } catch {
      set("error");
    }
  }
  return (
    <section id="contacto">
      <div className="wrap split">
        <div>
          <p className="label">Contacto</p>
          <h2>
            Hablemos de
            <br />
            tu proyecto.
          </h2>
          <p className="copy">
            Cuéntanos qué quieres resolver y cómo podemos ayudarte.
          </p>
        </div>
        {status === "done" ? (
          <div role="status">
            <CheckCircle2 className="text-cyan-400 mb-4" size={40} />
            <h3>Gracias por escribirnos.</h3>
            <p className="copy">Tu consulta quedó registrada.</p>
            <button className="mt-5 underline" onClick={() => set("idle")}>
              Enviar otra consulta
            </button>
          </div>
        ) : (
          <form onSubmit={send} className="grid gap-5">
            <label>
              Nombre
              <input
                name="name"
                autoComplete="name"
                placeholder="Tu nombre"
                required
                minLength={2}
                maxLength={100}
              />
            </label>
            <label>
              Correo electrónico
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="nombre@empresa.com"
                required
                maxLength={254}
              />
            </label>
            <label>
              Mensaje
              <textarea
                rows={4}
                name="message"
                required
                minLength={10}
                maxLength={2000}
                placeholder="Cuéntanos sobre tu proyecto"
              />
            </label>
            {["limit", "invalid", "error"].includes(status) && (
              <p role="alert">
                {status === "limit"
                  ? "Espera un minuto antes de volver a enviar."
                  : status === "invalid"
                    ? "Revisa tu nombre, correo y mensaje (mínimo 10 caracteres)."
                    : "No se pudo guardar la consulta. Vuelve a intentarlo."}
              </p>
            )}
            <Button disabled={status === "pending"}>
              {status === "pending" ? "Enviando…" : "Enviar mensaje"}
              <ArrowUpRight />
            </Button>
          </form>
        )}
      </div>
    </section>
  );
}
export default function Page() {
  const [menu, toggle] = useState(false);
  const [active, setActive] = useState("Inicio");
  useEffect(() => {
    function update() {
      setActive(
        [...links, "Contacto"]
          .reverse()
          .find(
            (l) =>
              document.getElementById(l.toLowerCase())!.getBoundingClientRect()
                .top <= 150,
          ) || "Inicio",
      );
    }
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape") toggle(false);
        }}
      >
        <div className="wrap flex items-center justify-between">
          <Logo />
          <nav id="nav" className={menu ? "open" : ""}>
            {links.map((l) => (
              <a
                key={l}
                aria-current={active === l ? "location" : undefined}
                href={"#" + l.toLowerCase()}
                onClick={() => toggle(false)}
              >
                {l}
              </a>
            ))}
          </nav>
          <div className="flex gap-4 items-center">
            <Button asChild size="sm">
              <a href="#contacto" onClick={() => toggle(false)}>
                Hablemos <ArrowUpRight />
              </a>
            </Button>
            <button
              className="md:hidden"
              aria-label="Menú"
              aria-controls="nav"
              aria-expanded={menu}
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <section id="inicio">
          <div className="wrap hero">
            <div className="relative z-10">
              <p className="label">Smart.tsx Technologies</p>
              <h1>
                Ingeniería
                <br />
                inteligente.
                <br />
                <span>Soluciones reales.</span>
              </h1>
              <p className="copy">
                Desarrollamos software a medida, protegemos tus datos y te
                ayudamos a tomar mejores decisiones tecnológicas.
              </p>
              <div className="actions flex gap-4">
                <Button asChild>
                  <a href="#contacto">
                    Hablemos de tu proyecto <ArrowUpRight />
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <a href="#servicios">
                    Ver servicios <ArrowDown />
                  </a>
                </Button>
              </div>
            </div>
            <Sculpture />
          </div>
        </section>
        <section id="servicios">
          <div className="wrap">
            <p className="label">Servicios</p>
            <h2>
              Lo que hacemos<span>.</span>
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
              {services.map(({ icon: Icon, title, text, detail }) => (
                <Dialog.Root key={title}>
                  <Dialog.Trigger className="card group">
                    <div className="flex justify-between items-start">
                      <Icon
                        size={34}
                        strokeWidth={1.6}
                        className="text-cyan-400"
                      />
                      <ArrowUpRight className="text-slate-400 group-hover:text-cyan-400" />
                    </div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </Dialog.Trigger>
                  <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 bg-black/75 z-40" />
                    <Dialog.Content className="modal">
                      <Dialog.Close
                        aria-label="Cerrar"
                        className="absolute top-5 right-5"
                      >
                        <X />
                      </Dialog.Close>
                      <Icon className="text-cyan-400 mb-6" size={38} />
                      <Dialog.Title className="text-2xl font-bold">
                        {title}
                      </Dialog.Title>
                      <Dialog.Description className="copy mb-7">
                        {detail}
                      </Dialog.Description>
                      <Dialog.Close asChild>
                        <Button asChild>
                          <a href="#contacto">
                            Consultar servicio <ArrowRight />
                          </a>
                        </Button>
                      </Dialog.Close>
                    </Dialog.Content>
                  </Dialog.Portal>
                </Dialog.Root>
              ))}
            </div>
          </div>
        </section>
        <section id="nosotros">
          <div className="wrap split">
            <div>
              <p className="label">Nosotros</p>
              <h2>
                Somos smart<span>.tsx</span>
              </h2>
            </div>
            <p className="copy">
              Somos una empresa de ingeniería de software y consultoría
              tecnológica. Trabajamos junto a tu equipo para entender cómo opera
              tu negocio y crear herramientas que puedas mantener, adaptar y
              ampliar.
            </p>
          </div>
        </section>
        <section id="proceso">
          <div className="wrap">
            <p className="label">Proceso</p>
            <h2>
              Cómo trabajamos<span>.</span>
            </h2>
            <div className="grid md:grid-cols-3 gap-9 mt-10">
              {[
                "Entendemos el reto",
                "Diseñamos y construimos",
                "Lanzamos y mejoramos",
              ].map((value, i) => (
                <div key={value} className="border-t border-slate-700 pt-6">
                  <span className="font-mono text-cyan-400">0{i + 1}</span>
                  <h3 className="mt-3">{value}</h3>
                  <p className="copy">
                    {
                      [
                        "Identificamos con tu equipo el problema, los usuarios y el resultado esperado.",
                        "Validamos el diseño contigo y entregamos versiones que puedes probar en cada etapa.",
                        "Ponemos la solución en marcha, capacitamos a tu equipo y revisamos el uso real.",
                      ][i]
                    }
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <Contact />
      </main>
      <footer className="wrap flex flex-wrap items-center justify-between gap-6 py-10">
        <Logo />
        <a href="#inicio">Volver arriba ↑</a>
      </footer>
    </>
  );
}
