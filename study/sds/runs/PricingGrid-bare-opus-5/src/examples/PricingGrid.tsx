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
  const { monthlyPlans, annualPlans, currentPlan, isLoading, setCurrentPlan } =
    usePricing();
  const [interval, setInterval] = useState<PricingInterval>("month");

  const plans = interval === "month" ? monthlyPlans : annualPlans;
  const sectionPadding = isMobile ? "600" : "1600";
  const flexGap = isMobile ? "600" : "1200";
  const itemSize = isMobile ? "full" : isTablet ? "half" : "minor";

  return (
    <Section padding={sectionPadding}>
      <Flex container direction="column" alignSecondary="stretch" gap={flexGap}>
        <Flex alignPrimary="center">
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
        </Flex>
        <Flex type="third" wrap gap={flexGap} alignPrimary="center">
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
