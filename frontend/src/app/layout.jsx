import "./globals.css";

export const metadata = {
  title: {
    default: "EduLearn",
    template: "%s | EduLearn",
  },
  description: "EduLearn - Personal Tutor Management Application",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
