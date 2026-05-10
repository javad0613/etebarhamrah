import { Link } from "react-router-dom";
import { ShoppingCart, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ProductCardProps {
  id: string;
  title: string;
  brand: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  installmentAvailable?: boolean;
  discount?: number;
}

const ProductCard = ({
  id,
  title,
  brand,
  price,
  originalPrice,
  image,
  rating,
  installmentAvailable = false,
  discount,
}: ProductCardProps) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  return (
    <Card className="group overflow-hidden card-hover">
      <Link to={`/product/${id}`}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={image}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {discount && (
            <Badge className="absolute top-2 right-2 bg-destructive">
              {discount}٪ تخفیف
            </Badge>
          )}
          {installmentAvailable && (
            <Badge className="absolute top-2 left-2 bg-success">
              اقساطی
            </Badge>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="absolute bottom-2 left-2 bg-background/80 backdrop-blur hover:bg-background"
          >
            <Heart className="h-4 w-4" />
          </Button>
        </div>
      </Link>

      <CardContent className="p-3 sm:p-4">
        <Link to={`/product/${id}`}>
          <p className="text-xs text-muted-foreground mb-1">{brand}</p>
          <h3 className="font-semibold text-xs sm:text-sm mb-1 sm:mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {title}
          </h3>
          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1 sm:mb-2">
            <span className="text-yellow-500">★</span>
            <span>{rating}</span>
          </div>
        </Link>
      </CardContent>

      <CardFooter className="p-3 sm:p-4 pt-0 flex items-center justify-between">
        <div>
          {originalPrice && (
            <p className="text-[10px] sm:text-xs text-muted-foreground line-through">
              {formatPrice(originalPrice)} تومان
            </p>
          )}
          <p className="text-sm sm:text-lg font-bold">
            {formatPrice(price)} <span className="text-[10px] sm:text-sm font-normal">تومان</span>
          </p>
        </div>
        <Button size="icon" className="bg-accent hover:bg-accent/90 h-8 w-8 sm:h-10 sm:w-10">
          <ShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ProductCard;
