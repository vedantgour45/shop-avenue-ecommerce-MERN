import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Package } from "lucide-react";
import { useCategories } from "@/hooks/useQueries";
import { Button } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { cn } from "@/utils";

function CategoryBanner({ cat, index }) {
  const hasImage = !!cat.coverImage;
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: 0.6,
        delay: (index % 3) * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <Link
        to={`/products?category=${cat._id}`}
        className="group relative block h-20 sm:h-28 lg:h-32 rounded-3xl overflow-hidden shadow-(--shadow-soft) border border-(--border)"
      >
        {/* Background: cover image, or an inverted theme fallback */}
        {hasImage ? (
          <img
            src={cat.coverImage}
            alt={cat.name}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-1600 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
          />
        ) : (
          <div className="absolute inset-0 bg-(--text-primary)">
            <CategoryIcon
              name={cat.icon}
              strokeWidth={1}
              className="absolute left-4 top-1/2 -translate-y-1/2 h-24 w-24 text-(--bg-primary) opacity-10"
            />
          </div>
        )}

        {/* Cinematic dark scrim for images only */}
        {hasImage && (
          <>
            <div className="absolute inset-0 bg-linear-to-l from-black/80 via-black/45 to-black/10" />
            <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
          </>
        )}

        {/* Content */}
        <div className="relative h-full flex flex-col items-end justify-center text-right px-4">
          <p className={cn("text-[10px] uppercase tracking-[0.22em] font-semibold mb-2 flex items-center gap-2", hasImage ? "text-white/70" : "text-(--bg-primary)/70")}>
            <Package className="h-3.5 w-3.5" />
            {cat.productsCount ?? 0}{" "}
            {cat.productsCount === 1 ? "product" : "products"}
          </p>
          <h2 className={cn("font-serif text-xl sm:text-xl font-semibold mb-3", hasImage ? "text-white drop-shadow-sm" : "text-(--bg-primary)")}>
            {cat.name}
          </h2>
          <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] font-medium transition-all group-hover:gap-3", hasImage ? "bg-white text-[#171717] shadow-md group-hover:bg-[#f5efe2]" : "bg-(--bg-primary) text-(--text-primary) shadow-sm hover:opacity-90")}>
            Explore Collection
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

function BannerSkeleton() {
  return <div className="skeleton rounded-3xl h-56 sm:h-64 lg:h-72" />;
}

export default function CategoriesPage() {
  const { data, isLoading } = useCategories();
  const categories = data?.data || [];

  return (
    <div className="min-h-screen page-enter">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 hero-sky" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[11px] uppercase tracking-[0.24em] text-(--accent) font-semibold mb-3"
          >
            Browse the collection
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="text-5xl sm:text-6xl font-semibold text-(--text-primary) mb-4"
          >
            Curated Categories
          </motion.h1>
          <p className="text-(--text-secondary) max-w-xl mx-auto text-lg">
            Explore our sophisticated collections designed for the discerning
            tastes.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {isLoading ? (
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <BannerSkeleton key={i} />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="text-6xl mb-4">🗂️</div>
            <h3 className="text-xl font-semibold text-(--text-primary) mb-2">
              No categories yet
            </h3>
            <p className="text-(--text-secondary) mb-6">
              Check back soon — we're stocking the shelves.
            </p>
            <Link to="/products">
              <Button>Browse all products</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {categories.map((cat, i) => (
              <CategoryBanner key={cat._id} cat={cat} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
