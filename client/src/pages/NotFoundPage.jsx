import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFoundPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 page-enter">
      <div className="text-center max-w-md">
        <motion.h1
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="text-[8rem] sm:text-[10rem] font-bold font-serif leading-none text-gradient"
        >
          404
        </motion.h1>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <h2 className="text-2xl font-bold text-(--text-primary) mb-3">
            Page not found
          </h2>
          <p className="text-(--text-secondary) mb-8">
            The page you're looking for has wandered off. Let's get you back to
            shopping.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/">
              <Button size="lg">
                <Home className="h-5 w-5" /> Back Home
              </Button>
            </Link>
            <Link to="/products">
              <Button size="lg" variant="secondary">
                <Search className="h-5 w-5" /> Browse Products
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
