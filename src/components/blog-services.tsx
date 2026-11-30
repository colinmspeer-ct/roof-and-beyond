import Link from "next/link";
import { blogServices } from "@/lib/blog";

export function BlogServices({ title, paths }: { title: string; paths?: readonly string[] }) {
  const services = paths
    ? blogServices.filter((service) => paths.includes(service.path))
    : blogServices;

  return (
    <section className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
      <h2 className="text-2xl text-navy">{title}</h2>
      <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
        {services.map(({ path, label }) => (
          <li key={path}>
            <Link
              href={path}
              className="inline-flex min-h-11 items-center font-semibold text-navy underline underline-offset-4 hover:text-rust"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
