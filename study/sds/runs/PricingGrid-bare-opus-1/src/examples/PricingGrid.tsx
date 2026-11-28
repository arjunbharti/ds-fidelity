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

const intervals: { value: PricingInterval; label: string }[] = [
  { value: "month", label: "Monthly" },
  { value: "year", label: "Yearly" },
];

export function PricingGrid() {
  const { isMobile, isTabletDown } = useMediaQuery();
  const { monthlyPlans, annualPlans, currentPlan, setCurrentPlan, isLoading } =
    usePricing();
  const [interval, setInterval] = useState<PricingInterval>("month");

  const plans = interval === "month" ? monthlyPlans : annualPlans;
  const sectionPadding = isMobile ? "600" : "1600";
  const flexGap = isMobile ? "600" : "1200";
  const itemSize = isTabletDown ? "full" : "minor";

  return (
    <Section padding={sectionPadding}>
      <Flex container direction="column" alignSecondary="center" gap={flexGap}>
        <Navigation direction="row" aria-label="Billing interval">
          {intervals.map(({ value, label }) => (
            <NavigationPill
              key={value}
              isSelected={interval === value}
              aria-pressed={interval === value}
              onPress={() => setInterval(value)}
            >
              {label}
            </NavigationPill>
          ))}
        </Navigation>
        <Flex
          type="third"
          wrap
          gap={flexGap}
          alignPrimary="center"
          alignSecondary="start"
        >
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
