import CartItems from "@/components/CartItems";
import { privatePage } from "@/lib/site";

export const metadata = privatePage("Your bag");

const Cart = () => {
    return (
        <div>
            <CartItems />
        </div>
    );
};

export default Cart;