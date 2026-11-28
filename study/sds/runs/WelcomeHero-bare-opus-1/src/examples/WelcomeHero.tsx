import { Hero } from "compositions";
import { useMediaQuery } from "hooks";
import { Button, Form, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";

  return (
    <Hero
      padding={sectionPadding}
      variant="subtle"
      flexProps={{ gap: "1200" }}
    >
      <TextContentTitle
        align="center"
        title="Welcome Home"
        subtitle="We're happy to have you."
      />
      <Form singleLine onSubmit={(event) => event.preventDefault()}>
        <InputField
          aria-label="Email address"
          type="email"
          name="email"
          placeholder="you@example.com"
        />
        <Button type="submit" variant="neutral">
          Get updates
        </Button>
      </Form>
    </Hero>
  );
}
