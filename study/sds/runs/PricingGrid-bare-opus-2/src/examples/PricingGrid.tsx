import {
  PricingCard,
  PricingCardSkeleton,
  pricingPlanToPricingCardProps,
} from "compositions";
import { usePricing, type PricingInterval } from "data";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Navigation, NavigationPill } from "primitives";
import { useState } from "react";

export function PricingGrid() {
  const { isMobile } = useMediaQuery();
  const { monthlyPlans, annualPlans, currentPlan, setCurrentPlan, isLoading } =
    usePricing();
  const [interval, setInterval] = useState<PricingInterval>("month");

  const flexGap = isMobile ? "600" : "1200";
  const sectionPadding = isMobile ? "600" : "1600";
  const plans = interval === "month" ? monthlyPlans : annualPlans;

  return (
    <Section padding={sectionPadding} variant="subtle">
      <Flex container direction="column" alignSecondary="center" gap={flexGap}>
        <Navigation direction="row" aria-label="Billing interval">
          <NavigationPill
            isSelected={interval === "month"}
            onPress={() => setInterval("month")}
          >
            Monthly
          </NavigationPill>
          <NavigationPill
            isSelected={interval === "year"}
            onPress={() => setInterval("year")}
          >
            Yearly
          </NavigationPill>
        </Navigation>
        <Flex
          type="third"
          wrap
          gap={flexGap}
          alignPrimary="center"
          alignSecondary="stretch"
        >
          {isLoading
            ? [0, 1, 2].map((i) => (
                <FlexItem key={i} size="minor">
                  <PricingCardSkeleton size="large" />
                </FlexItem>
              ))
            : plans.map((plan, index) => (
                <FlexItem key={plan.id} size="minor">
                  <PricingCard
                    {...pricingPlanToPricingCardProps(
                      plan,
                      index,
                      currentPlan,
                      setCurrentPlan,
                    )}
                  />
                </FlexItem>
              ))}
        </Flex>
      </Flex>
    </Section>
  );
}
