import React from 'react'
import { ShoppingCart, Heart, HeartOff } from 'lucide-react'
import { Product, WishlistItem } from '../integrations/aws/dynamodb'

interface ProductGridProps {
  products: Product[]
  onAddToCart: (productId: number, size?: string, color?: string) => void
  onAddToWishlist: (productId: number) => void
  wishlistItems: WishlistItem[]
}

const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  onAddToCart,
  onAddToWishlist,
  wishlistItems
}) => {
  const isInWishlist = (productId: number) => {
    return wishlistItems.some(item => item.product_id === productId)
  }

  const handleAddToCart = (productId: number) => {
    onAddToCart(productId)
  }

  const handleWishlistToggle = (productId: number) => {
    onAddToWishlist(productId)
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <section className="text-center py-12 bg-gradient-to-r from-golf-green via-golf-blue to-golf-pink rounded-2xl text-white">
        <h1 className="text-4xl md:text-6xl font-black mb-4">
          GOLF WANG
        </h1>
        <p className="text-xl md:text-2xl font-light opacity-90">
          Colorful Streetwear • Tyler's Vision
        </p>
      </section>

      {/* Products Grid */}
      <section>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Featured Products</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <div key={product.id} className="product-card hover-lift">
              {/* Product Image */}
              <div className="relative aspect-square overflow-hidden bg-gray-100">
                <img
                  src={product.image_url || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                />
                
                {/* Wishlist Button */}
                <button
                  onClick={() => handleWishlistToggle(product.id)}
                  className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 group"
                >
                  {isInWishlist(product.id) ? (
                    <Heart className="h-5 w-5 text-golf-pink fill-current" />
                  ) : (
                    <Heart className="h-5 w-5 text-gray-400 group-hover:text-golf-pink transition-colors" />
                  )}
                </button>

                {/* Quick Add to Cart */}
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300">
                  <button
                    onClick={() => handleAddToCart(product.id)}
                    className="w-full btn-golf flex items-center justify-center space-x-2"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    <span>Quick Add</span>
                  </button>
                </div>
              </div>

              {/* Product Info */}
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">
                  {product.name}
                </h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {product.description}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-golf-green">
                    ${product.price.toFixed(2)}
                  </span>
                  
                  <button
                    onClick={() => handleAddToCart(product.id)}
                    className="btn-golf-secondary text-sm px-4 py-2"
                  >
                    Add to Cart
                  </button>
                </div>

                {/* Stock Status */}
                {product.stock_quantity && product.stock_quantity < 10 && (
                  <div className="mt-2">
                    <span className="text-xs text-golf-orange font-medium">
                      Only {product.stock_quantity} left!
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {products.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <ShoppingCart className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              No products available
            </h3>
            <p className="text-gray-500">
              Check back later for new arrivals!
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

export default ProductGrid
