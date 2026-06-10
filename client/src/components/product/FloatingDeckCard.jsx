import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from 'framer-motion'
import { Heart, ShoppingCart, Star } from 'lucide-react'
import { addToCart } from '@/store/slices/cartSlice'
import { useWishlist } from '@/hooks/useWishlist'
import { formatCurrency, cn } from '@/utils'
import { showSuccess, showError } from '@/lib/toast'

/**
 * A "playing card" that floats in space: gentle continuous bob, 3D tilt that
 * follows the cursor, a moving sheen, and depth-popped content. A showcase tile —
 * tap to open the product; full selection happens via "View all".
 */
import fallbackImg from '@/assets/productFallback.png'

export default function FloatingDeckCard({ product, index = 0 }) {
  const dispatch = useDispatch()
  const { isWishlisted, toggle } = useWishlist()
  const wished = isWishlisted(product._id)
  const [imgLoaded, setImgLoaded] = useState(false)
  const ref = useRef(null)

  // Pointer-driven 3D tilt
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const rotateX = useSpring(useTransform(py, [0, 1], [13, -13]), { stiffness: 150, damping: 16 })
  const rotateY = useSpring(useTransform(px, [0, 1], [-15, 15]), { stiffness: 150, damping: 16 })
  const sheenX = useTransform(px, (v) => `${v * 100}%`)
  const sheenY = useTransform(py, (v) => `${v * 100}%`)
  const sheen = useMotionTemplate`radial-gradient(220px circle at ${sheenX} ${sheenY}, rgba(255,255,255,0.35), transparent 60%)`

  const onMove = (e) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  const reset = () => { px.set(0.5); py.set(0.5) }

  const stop = (e) => { e.preventDefault(); e.stopPropagation() }
  const addCart = (e) => {
    stop(e)
    if (product.stock === 0) return showError('Product is out of stock')
    dispatch(addToCart(product))
    showSuccess('Added to cart!')
  }
  const onWish = (e) => { stop(e); toggle(product) }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: (index % 8) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="[perspective:1100px]"
    >
      <div className="float-bob" style={{ animationDelay: `${(index % 6) * 0.55}s` }}>
        <motion.div
          ref={ref}
          onMouseMove={onMove}
          onMouseLeave={reset}
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          className="group relative"
        >
          <Link to={`/products/${product._id}`} className="block">
            <div className="relative aspect-[5/7] rounded-[22px] overflow-hidden bg-(--bg-secondary) ring-1 ring-black/5 shadow-[0_20px_45px_-18px_rgba(28,25,22,0.55)] transition-shadow duration-500 group-hover:shadow-[0_45px_75px_-22px_rgba(28,25,22,0.65)]">
              {!imgLoaded && <div className="absolute inset-0 skeleton" />}
              <img
                src={product.imageUrl || fallbackImg}
                alt={product.name}
                onError={(e) => { e.target.src = fallbackImg; e.target.onerror = null; }}
                onLoad={() => setImgLoaded(true)}
                className={cn(
                  'w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105',
                  imgLoaded ? 'opacity-100' : 'opacity-0'
                )}
              />

              {/* legibility gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

              {/* cursor-following sheen (playing-card gloss) */}
              <motion.div
                aria-hidden
                style={{ backgroundImage: sheen }}
                className="absolute inset-0 mix-blend-soft-light opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              />

              {/* stock badge */}
              {product.stock === 0 ? (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-medium backdrop-blur" style={{ transform: 'translateZ(40px)' }}>
                  Out of stock
                </span>
              ) : product.stock <= 10 ? (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#16a34a] text-white text-[11px] font-medium" style={{ transform: 'translateZ(40px)' }}>
                  Only {product.stock} left
                </span>
              ) : null}

              {/* wishlist */}
              <button
                onClick={onWish}
                aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                style={{ transform: 'translateZ(60px)' }}
                className={cn(
                  'absolute top-3 right-3 h-9 w-9 rounded-full flex items-center justify-center backdrop-blur-md border shadow-sm transition-colors cursor-pointer',
                  wished ? 'bg-[#dc2626] border-[#dc2626] text-white' : 'bg-white/85 border-white/40 text-gray-700 hover:bg-white'
                )}
              >
                <Heart className={cn('h-4 w-4', wished && 'fill-current')} />
              </button>

              {/* info + quick add (popped forward) */}
              <div className="absolute inset-x-0 bottom-0 p-4" style={{ transform: 'translateZ(55px)' }}>
                <p className="text-[10px] uppercase tracking-[0.18em] text-white/65 mb-1">
                  {product.category?.name || 'Collection'}
                </p>
                <h3 className="font-serif text-xl text-white leading-tight line-clamp-1">{product.name}</h3>
                <div className="flex items-center justify-between gap-2 mt-2">
                  <div>
                    <span className="text-white font-semibold text-lg">{formatCurrency(product.price)}</span>
                    {product.numReviews > 0 && (
                      <span className="ml-2 inline-flex items-center gap-1 text-white/70 text-xs">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {product.rating?.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={addCart}
                    disabled={product.stock === 0}
                    aria-label={product.stock === 0 ? 'Out of stock' : 'Add to cart'}
                    className="h-10 w-10 shrink-0 rounded-full bg-gradient-to-br from-[#d9ad5e] to-[#a87519] text-white flex items-center justify-center shadow-[0_6px_18px_-4px_rgba(176,125,26,0.8)] hover:brightness-110 active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ShoppingCart className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </Link>
        </motion.div>

        {/* floating ground shadow */}
        <div className="mx-auto mt-4 h-3 w-2/3 rounded-[50%] bg-black/25 blur-md opacity-50 transition-all duration-500 group-hover:w-3/5 group-hover:opacity-30" />
      </div>
    </motion.div>
  )
}
