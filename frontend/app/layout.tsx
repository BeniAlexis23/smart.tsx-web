import "@fontsource-variable/manrope/index.css";
import "./globals.css";
export const metadata = {
  title: "smart.tsx Technologies | Ingeniería inteligente",
  description:
    "Desarrollo de software, consultoría, ciberseguridad e infraestructura tecnológica para empresas.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
