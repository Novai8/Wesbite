import type { Metadata } from "next";
import Link from "next/link";
import { CategoryShowcase } from "@/components/category-showcase";
import { getCatalogueSnapshot } from "@/lib/catalogue-server";
import { categoryTabs } from "@/lib/category-tabs";

export const metadata: Metadata = {
  title: "Electronics",
  description: "Explore Fyndra's electronics showcase.",
};

type Props = {
  searchParams: Promise<{ tab?: string | string[] }>;
};

function resolveTab(value: string | string[] | undefined) {
  const slug = Array.isArray(value) ? value[0] : value;
  return categoryTabs.find((tab) => tab.slug === slug);
}

export default async function CategoriesPage({ searchParams }: Props) {
  const params = await searchParams;
  const activeTab = resolveTab(params.tab);

  if (activeTab?.slug === "electronics") {
    const { products, categories } = await getCatalogueSnapshot();
    const shelvesInTab = categories.filter((category) =>
      activeTab.shelves.includes(category.slug),
    );
    const tabProducts = products.filter((product) =>
      activeTab.shelves.includes(product.categorySlug),
    );

    return (
      <main className="categories-page" data-fullscreen="true">
        <CategoryShowcase
          tab={activeTab}
          products={tabProducts}
          shelves={shelvesInTab}
        />
      </main>
    );
  }

  return (
    <main className="categories-page">
      <div className="container-page categories-head">
        <p className="eyebrow">The shelves</p>
        <h1>Choose a category.</h1>
        <p className="categories-lede">
          Browse the Fyndra catalogue by category.
        </p>
      </div>
      <section className="container-page categories-body" aria-label="Categories">
        <div className="categories-index-grid">
          {categoryTabs.map((tab) => (
            <Link
              key={tab.slug}
              href={`/categories?tab=${tab.slug}`}
              className="categories-index-card"
            >
              <span className="categories-index-name">{tab.name}</span>
              <span className="categories-index-blurb">{tab.blurb}</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
