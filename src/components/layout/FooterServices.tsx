"use client";

import SiteIcon from "@/components/ui/SiteIcon";
import { useId, useState } from "react";
import Link from "next/link";

type Category = {
  id: number;
  name: string;
  services: { id: number; title: string; href: string }[];
};

function CategoryItem({ category }: { category: Category }) {
  const [open, setOpen] = useState(false);
  const panelID = useId();
  const buttonID = useId();
  if (!category.services.length) return <li>{category.name}</li>;

  return (
    <li className="footer-category">
      <button
        id={buttonID}
        className="footer-category__toggle"
        type="button"
        aria-expanded={open}
        aria-controls={panelID}
        onClick={() => setOpen(!open)}
      >
        <span>{category.name}</span>
        <SiteIcon name="chevron-down" />
      </button>
      <div
        id={panelID}
        className="footer-category__panel"
        data-open={open}
        inert={!open}
        aria-hidden={!open}
        aria-labelledby={buttonID}
      >
        <div className="footer-category__clip">
          <ul>
            {category.services.map((service) => (
              <li key={service.id}>
                <Link href={service.href}>{service.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}

export default function FooterServices({
  categories,
}: {
  categories: Category[];
}) {
  return (
    <ul className="footer-categories">
      {categories.map((category) => (
        <CategoryItem key={category.id} category={category} />
      ))}
    </ul>
  );
}
