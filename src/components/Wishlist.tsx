import React from 'react'
import { X, ShoppingCart, Trash2, Heart } from 'lucide-react'
import { WishlistItem, Product } from '../integrations/aws/dynamodb'

interface WishlistProps {
  wishlistItems: WishlistItem[]
  products: Product[]
  onClose: () => void
  onRemoveItem: (wishlistItemId: number) => void
  onAddToCart: (productId: number, size?: string, color?: string) => void
}

const Wishlist: React.FC<WishlistProps> = ({
  wishlistItems,
  products,
  onClose,
  onRemoveItem,
  onAddToCart
}) => {
  const getProductById = (productId: number) => {
    return products.find(p => p.id === productId)
  }

  const handleMoveToCart = (productId: number, wishlistItemId: number) => {
    onAddToCart(productId)
    onRemoveItem(wishlistItemId)
  }

  return (
    <>
      {/* Overlay */}
      <div className="overlay" onClick={onClose} />
      
      {/* Wishlist Sidebar */}
      <div className="sidebar open">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                Wishlist ({wishlistItems.length})
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-6 w-6 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Wishlist Items */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {wishlistItems.length === 0 ? (
              <div className="p-6 text-center">
                <div className="text-gray-400 mb-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center">
                    <Heart className="h-8 w-8" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-600 mb-2">
                  Your wishlist is empty
                </h3>
                <p className="text-gray-500 mb-4">
                  Save items you love for later!
                </p>
                <button
                  onClick={onClose}
                  className="btn-golf-secondary"
                >
                  Discover Products
                </button>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                {wishlistItems.map((item) => {
                  const product = getProductById(item.product_id)
                  if (!product) return null

                  return (
                    <div key={item.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                      {/* Product Image */}
                      <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={product.image_url || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=100'}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-800 mb-1">
                          {product.name}
                        </h4>
                        <p className="text-sm text-gray-600 mb-2">
                          {product.description}
                        </p>
                        <p className="text-lg font-bold text-golf-green">
                          ${product.price.toFixed(2)}
                        </p>

                        {/* Stock Status */}
                        {product.stock_quantity && product.stock_quantity < 10 && (
                          <p className="text-xs text-golf-orange font-medium mt-1">
                            Only {product.stock_quantity} left!
                          </p>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col space-y-2">
                        <button
                          onClick={() => handleMoveToCart(product.id, item.id)}
                          className="flex items-center space-x-2 px-3 py-2 bg-golf-green text-white rounded-lg hover:bg-golf-blue transition-colors text-sm font-medium"
                        >
                          <ShoppingCart className="h-4 w-4" />
                          <span>Add to Cart</span>
                        </button>
                        
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="flex items-center space-x-2 px-3 py-2 text-gray-500 hover:text-red-500 transition-colors text-sm"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {wishlistItems.length > 0 && (
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="space-y-3">
                <button 
                  className="w-full btn-golf-secondary text-lg"
                  onClick={() => {
                    // Add all wishlist items to cart
                    wishlistItems.forEach(item => {
                      const product = getProductById(item.product_id)
                      if (product) {
                        onAddToCart(product.id)
                      }
                    })
                  }}
                >
                  Add All to Cart
                </button>
                
                <button
                  onClick={onClose}
                  className="w-full text-gray-600 hover:text-golf-green transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default Wishlist
