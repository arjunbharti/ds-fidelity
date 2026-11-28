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
  const { isMobile, isTablet } = useMediaQuery();
  const flexGap = isMobile ? "600" : "1200";
  const sectionPadding = isMobile ? "600" : "1600";
  const itemSize = isMobile ? "full" : isTablet ? "half" : "minor";

  const [interval, setInterval] = useState<PricingInterval>("month");
  const { monthlyPlans, annualPlans, currentPlan, setCurrentPlan, isLoading } =
    usePricing();
  const plans = interval === "month" ? monthlyPlans : annualPlans;

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex container direction="column" alignSecondary="stretch" gap="1200">
        <Flex alignPrimary="center">
          <Navigation direction="row" aria-label="Billing interval">
            <NavigationPill
              isSelected={interval === "month"}
              aria-pressed={interval === "month"}
              onPress={() => setInterval("month")}
            >
              Monthly
            </NavigationPill>
            <NavigationPill
              isSelected={interval === "year"}
              aria-pressed={interval === "year"}
              onPress={() => setInterval("year")}
            >
              Yearly
            </NavigationPill>
          </Navigation>
        </Flex>
        <Flex wrap gap={flexGap} type="third" alignPrimary="center">
          {isLoading
            ? [0, 1, 2].map((i) => (
                <FlexItem key={i} size={itemSize}>
                  <PricingCardSkeleton size="large" />
                </FlexItem>
              ))
            : plans.map((plan, index) => (
                <FlexItem key={plan.id} size={itemSize}>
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
