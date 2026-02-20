// @ts-nocheck

export function run(input) {
  // Use a default empty object if metafield is missing
  const configuration = JSON.parse(
    input.discountNode.metafield?.value ?? "{}"
  );

  if (!configuration.tiers || !Array.isArray(configuration.tiers)) {
    return {
      discountApplicationStrategy: "FIRST",
      discounts: [],
    };
  }

  const discounts = [];

  for (const line of input.cart.lines) {
    const quantity = line.quantity;
    let bestDiscount = 0;

    // Find the highest applicable discount tier
    for (const tier of configuration.tiers) {
      const minQty = parseInt(tier.minQty);
      const discountVal = parseFloat(tier.discount);

      if (quantity >= minQty && discountVal > bestDiscount) {
        bestDiscount = discountVal;
      }
    }

    if (bestDiscount > 0) {
      discounts.push({
        targets: [
          {
            productVariant: {
              id: line.merchandise.id,
            },
          },
        ],
        value: {
          percentage: {
            value: bestDiscount,
          },
        },
      });
    }
  }

  return {
    discountApplicationStrategy: "FIRST",
    discounts: discounts,
  };
}