import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center py-24 bg-canvas text-primary-text">
      <Container size="narrow" className="text-center">
        <Badge variant="cyan" size="md" className="mb-6">
          Error 404
        </Badge>
        <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
          Page <span className="font-editorial italic font-normal text-cyan">not found</span>
        </h1>
        <p className="font-body text-secondary-text text-base sm:text-lg max-w-md mx-auto mb-10 leading-relaxed">
          The coordinate you requested does not exist or has been shifted within our architectural grid.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/">
            <Button variant="primary" size="md">
              Return Home
            </Button>
          </Link>
          <Link href="/contact">
            <Button variant="secondary" size="md">
              Contact Us
            </Button>
          </Link>
        </div>
      </Container>
    </main>
  );
}

