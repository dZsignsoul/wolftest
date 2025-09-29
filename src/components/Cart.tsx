import React from 'react'
import { X, Plus, Minus, Trash2 } from 'lucide-react'
import { CartItem, Product } from '../integrations/aws/dynamodb'

interface CartProps {
  cartItems: CartItem[]
  products: Product[]
  onClose: () => void
  onRemoveItem: (cartItemId: number) => void
}

const Cart: React.FC<CartProps> = ({
  cartItems,
  products,
  onClose,
  onRemoveItem
}) => {
  const getProductById = (productId: number) => {
    return products.find(p => p.id === productId)
  }

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const product = getProductById(item.product_id)
      return total + (product?.price || 0) * item.quantity
    }, 0)
  }

  const calculateTax = (subtotal: number) => {
    return subtotal * 0.0875 // 8.75% tax rate
  }

  const calculateShipping = (subtotal: number) => {
    return subtotal >= 75 ? 0 : 9.99 // Free shipping over $75
  }

  const calculateTotal = () => {
    const subtotal = calculateSubtotal()
    const tax = calculateTax(subtotal)
    const shipping = calculateShipping(subtotal)
    return subtotal + tax + shipping
  }

  const updateQuantity = async (cartItemId: number, newQuantity: number) => {
    if (newQuantity < 1) return
    
    try {
      // For now, we'll remove and re-add with new quantity
      // In production, you'd want an updateCartItemQuantity method
      const item = cartItems.find(item => item.id === cartItemId)
      if (item) {
        await onRemoveItem(cartItemId)
        
        // Add back with new quantity
        const db = new (await import('../integrations/aws/dynamodb')).DynamoDBService()
        for (let i = 0; i < newQuantity; i++) {
          await db.addToCart({
            user_id: item.user_id,
            product_id: item.product_id,
            quantity: 1,
            size: item.size,
            color: item.color
          })
        }
        
        // Trigger refresh by calling the parent's refresh method
        window.location.reload() // Simple refresh for now
      }
    } catch (error) {
      console.error('Error updating quantity:', error)
    }
  }

  return (
    <>
      {/* Overlay */}
      <div className="overlay" onClick={onClose} />
      
      {/* Cart Sidebar */}
      <div className="sidebar open">
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                Shopping Cart ({cartItems.length})
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-6 w-6 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Cart Items */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {cartItems.length === 0 ? (
              <div className="p-6 text-center">
                <div className="text-gray-400 mb-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center">
                    <Trash2 className="h-8 w-8" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-600 mb-2">
                  Your cart is empty
                </h3>
                <p className="text-gray-500 mb-4">
                  Add some Golf Wang items to get started!
                </p>
                <button
                  onClick={onClose}
                  className="btn-golf"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                {cartItems.map((item) => {
                  const product = getProductById(item.product_id)
                  if (!product) return null

                  return (
                    <div key={item.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                      {/* Product Image */}
                      <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={product.image_url || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=100'}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-800 truncate">
                          {product.name}
                        </h4>
                        <p className="text-sm text-gray-600">
                          ${product.price.toFixed(2)}
                        </p>
                        {item.size && (
                          <p className="text-xs text-gray-500">Size: {item.size}</p>
                        )}
                        {item.color && (
                          <p className="text-xs text-gray-500">Color: {item.color}</p>
                        )}
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1 bg-white rounded-lg border">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-4 w-4 text-gray-600" />
                          </button>
                          <span className="px-3 py-1 text-sm font-medium min-w-[40px] text-center">
                            {item.quantity}
                          </span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1 hover:bg-gray-100 rounded"
                          >
                            <Plus className="h-4 w-4 text-gray-600" />
                          </button>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => onRemoveItem(item.id)}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Footer - Checkout */}
          {cartItems.length > 0 && (
            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="space-y-4">
                {/* Price Breakdown */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Subtotal:</span>
                    <span>${calculateSubtotal().toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Tax (8.75%):</span>
                    <span>${calculateTax(calculateSubtotal()).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Shipping:</span>
                    <span>
                      {calculateShipping(calculateSubtotal()) === 0 ? (
                        <span className="text-golf-green font-medium">FREE</span>
                      ) : (
                        `$${calculateShipping(calculateSubtotal()).toFixed(2)}`
                      )}
                    </span>
                  </div>
                  {calculateSubtotal() < 75 && (
                    <div className="text-xs text-golf-blue">
                      Add ${(75 - calculateSubtotal()).toFixed(2)} more for free shipping!
                    </div>
                  )}
                  <div className="border-t border-gray-300 pt-2">
                    <div className="flex items-center justify-between text-lg font-bold text-gray-800">
                      <span>Total:</span>
                      <span className="text-golf-green">
                        ${calculateTotal().toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Checkout Button */}
                <button className="w-full btn-golf text-lg">
                  Checkout
                </button>

                {/* Continue Shopping */}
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

export default Cart
