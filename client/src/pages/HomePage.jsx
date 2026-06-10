import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Shield,
  Truck,
  RefreshCw,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import FloatingDeckCard from "@/components/product/FloatingDeckCard";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { useProducts, useCategories } from "@/hooks/useQueries";
import { cn } from "@/utils";

const HERO_WORDS = [
  { t: "Discover" },
  { t: "what" },
  { t: "inspires", accent: true },
  { t: "you." },
];

const heroContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const heroWord = {
  hidden: { opacity: 0, y: 30, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

function HeroSection() {
  const { scrollY } = useScroll();
  // Subtle parallax on the atmospheric wash as the page scrolls.
  const skyY = useTransform(scrollY, [0, 600], [0, 130]);

  return (
    <section className="relative min-h-[88vh] flex items-center justify-center overflow-hidden">
      {/* Warm atmospheric wash with subtle scroll parallax */}
      <motion.div
        style={{ y: skyY }}
        className="absolute -top-32 -bottom-32 left-0 right-0 hero-sky"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-(--border) text-(--text-secondary) text-[11px] font-semibold uppercase tracking-[0.08em] mb-8"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Premium Shopping Experience
        </motion.div>

        <motion.h1
          variants={heroContainer}
          initial="hidden"
          animate="show"
          className="flex flex-wrap items-baseline justify-center gap-x-[0.28em] gap-y-1 text-6xl sm:text-7xl lg:text-[5rem] font-medium text-(--text-primary) leading-[1.02] mb-6"
        >
          {HERO_WORDS.map((w, i) => (
            <motion.span
              key={i}
              variants={heroWord}
              className={cn(
                "inline-block",
                w.accent && "italic font-semibold text-(--accent)",
              )}
            >
              {w.t}
            </motion.span>
          ))}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg sm:text-xl text-(--text-secondary) max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Curated collections of premium products - from everyday essentials to
          exclusive finds - delivered with care and elegance.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <Link to="/products">
            <Button size="xl" className="group">
              Shop Now
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
          <Link to="/categories">
            <Button variant="secondary" size="xl">
              Explore Categories
            </Button>
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-16 mt-16 pt-16"
        >
          {[
            { label: "Happy Customers", value: "10K+" },
            { label: "Premium Products", value: "500+" },
            { label: "Avg. Rating", value: "4.9★" },
            { label: "Fast Delivery", value: "2-3 Days" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl font-bold text-(--text-primary)">
                {stat.value}
              </div>
              <div className="text-sm text-(--text-muted) mt-0.5">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    { icon: Truck, title: "Free Shipping", desc: "On orders above ₹999" },
    {
      icon: Shield,
      title: "Secure Payment",
      desc: "Razorpay secured checkout",
    },
    {
      icon: RefreshCw,
      title: "Easy Returns",
      desc: "30-day hassle-free returns",
    },
    { icon: Star, title: "Premium Quality", desc: "Curated for excellence" },
  ];

  return (
    <section className="py-5 border-y border-(--border) glass">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex flex-col items-center text-center gap-3 p-4"
            >
              <div className="h-12 w-12 rounded-2xl bg-(--accent-subtle) flex items-center justify-center">
                <f.icon className="h-6 w-6 text-(--accent)" />
              </div>
              <div>
                <h3 className="font-semibold text-(--text-primary) text-sm">
                  {f.title}
                </h3>
                <p className="text-xs text-(--text-muted) mt-0.5">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CategoriesSection({ categories, loading }) {
  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <div>
            <p className="text-[11px] text-(--accent) font-semibold uppercase tracking-[0.2em] mb-3">
              Browse by Category
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold font-serif text-(--text-primary)">
              Shop by Interest
            </h2>
          </div>
        </motion.div>

        <div className="flex justify-center">
          <div className="flex flex-wrap justify-center gap-4">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="skeleton rounded-2xl aspect-square" />
                ))
              : categories?.slice(0, 6).map((cat, i) => (
                  <motion.div
                    key={cat._id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <Link
                      to={`/products?category=${cat._id}`}
                      className="group w-32 h-32 flex flex-col items-center gap-3 p-4 rounded-2xl border border-(--border) bg-(--bg-card) hover:border-(--accent) hover:bg-(--accent-subtle) transition-all duration-200 text-center"
                    >
                      <div className="h-12 w-12 rounded-xl bg-(--accent-subtle) group-hover:bg-(--accent)/20 flex items-center justify-center transition-colors">
                        <CategoryIcon
                          name={cat.icon}
                          className="h-6 w-6 text-(--accent)"
                        />
                      </div>
                      <span className="text-xs font-medium text-(--text-primary) line-clamp-2">
                        {cat.name}
                      </span>
                    </Link>
                  </motion.div>
                ))}
          </div>
        </div>

        <div className="text-center mt-16">
          <Link to="/categories">
            <Button size="xl" className="group/cta">
              View All Categories
              <ArrowRight className="h-5 w-5 transition-transform group-hover/cta:translate-x-1" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function BrowseSection({ products, loading }) {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-[11px] uppercase tracking-[0.24em] text-(--accent) font-semibold mb-3">
            Handpicked for you
          </p>
          <h2 className="text-4xl sm:text-5xl font-semibold font-serif text-(--text-primary)">
            Browse Products
          </h2>
          <p className="text-(--text-secondary) mt-3 max-w-md mx-auto">
            A glimpse of the our collection - just a few of the bestsellers
          </p>
        </motion.div>

        {/* Floating "playing card" deck */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 sm:gap-x-10 gap-y-14">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-5/7 rounded-[22px] skeleton" />
              ))
            : products
                ?.slice(0, 8)
                .map((product, i) => (
                  <FloatingDeckCard
                    key={product._id}
                    product={product}
                    index={i}
                  />
                ))}
        </div>

        <div className="text-center mt-16">
          <Link to="/products">
            <Button size="xl" className="group/cta">
              View All Products
              <ArrowRight className="h-5 w-5 transition-transform group-hover/cta:translate-x-1" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { data: browseData, isLoading: browseLoading } = useProducts({
    sortBy: "rating",
    sortOrder: "desc",
    limit: 8,
  });
  const { data: categoriesData, isLoading: catLoading } = useCategories();

  return (
    <div className="page-enter">
      <HeroSection />
      <FeaturesSection />
      <CategoriesSection
        categories={categoriesData?.data}
        loading={catLoading}
      />
      <BrowseSection products={browseData?.data} loading={browseLoading} />
    </div>
  );
}
