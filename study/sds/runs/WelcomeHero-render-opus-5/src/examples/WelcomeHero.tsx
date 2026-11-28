import { Hero } from "compositions";
import { Flex } from "layout";
import { Button, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Hero variant="subtle" flexProps={{ gap: "1200" }}>
      <TextContentTitle
        align="center"
        title="Welcome Home"
        subtitle="We're happy to have you."
      />
      <form onSubmit={(e) => e.preventDefault()}>
        <Flex direction="row" gap="300" alignSecondary="center">
          <InputField
            aria-label="Email address"
            type="email"
            name="email"
            placeholder="you@example.com"
          />
          <Button type="submit" variant="neutral" onPress={() => {}}>
            Get updates
          </Button>
        </Flex>
      </form>
    </Hero>
  );
}
