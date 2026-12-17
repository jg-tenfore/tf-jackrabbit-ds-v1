import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PRODUCT_IMAGE_LIBRARY } from "@/components/kiosk/product-image/product-image-library";
import { ImageGrid, imageStory } from "@/components/kiosk/product-image/product-image-story-kit";

// One story per photo, generated from the catalog ids (Dec 17). Names and
// paths are read live from the catalog, so only a new or removed item needs
// an edit here.
const meta = {
    title: "Design System/Product Images/Menu",
    parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

/** Every menu image at once. */
export const All: StoryObj = { name: "All menu", render: () => <ImageGrid images={PRODUCT_IMAGE_LIBRARY["menu"]} /> };

export const Cheeseburger = imageStory("menu", "cheeseburger");
export const ChickenSandwich = imageStory("menu", "chicken-sandwich");
export const PulledPorkSandwich = imageStory("menu", "pulled-pork-sandwich");
export const HotDog = imageStory("menu", "hot-dog");
export const GrilledCheese = imageStory("menu", "grilled-cheese");
export const Quesadilla = imageStory("menu", "quesadilla");
export const FrenchFries = imageStory("menu", "french-fries");
export const SoftPretzel = imageStory("menu", "soft-pretzel");
export const PotatoChips = imageStory("menu", "potato-chips");
export const KettleChips = imageStory("menu", "kettle-chips");
export const PretzelCrisps = imageStory("menu", "pretzel-crisps");
export const Popcorn = imageStory("menu", "popcorn");
export const Takis = imageStory("menu", "takis");
export const Hummus = imageStory("menu", "hummus");
export const Mms = imageStory("menu", "mms");
export const Snickers = imageStory("menu", "snickers");
export const ChocolateBar = imageStory("menu", "chocolate-bar");
export const PeanutButterCups = imageStory("menu", "peanut-butter-cups");
export const GranolaBar = imageStory("menu", "granola-bar");
export const Cookie = imageStory("menu", "cookie");
export const FruitCup = imageStory("menu", "fruit-cup");
export const BottleOfWater = imageStory("menu", "bottle-of-water");
export const Soda = imageStory("menu", "soda");
export const LemonLimeSoda = imageStory("menu", "lemon-lime-soda");
export const SportsDrink = imageStory("menu", "sports-drink");
export const IcedTea = imageStory("menu", "iced-tea");
export const Coffee = imageStory("menu", "coffee");
export const EnergyDrink = imageStory("menu", "energy-drink");
export const OrangeJuice = imageStory("menu", "orange-juice");
export const Milkshake = imageStory("menu", "milkshake");
export const DomesticBeer = imageStory("menu", "domestic-beer");
export const CraftBeer = imageStory("menu", "craft-beer");
export const HardSeltzer = imageStory("menu", "hard-seltzer");
export const Wine = imageStory("menu", "wine");
export const AperolSpritz = imageStory("menu", "aperol-spritz");
export const OldFashioned = imageStory("menu", "old-fashioned");
export const Negroni = imageStory("menu", "negroni");
export const WhiskeySour = imageStory("menu", "whiskey-sour");
export const MoscowMule = imageStory("menu", "moscow-mule");
export const GinAndTonic = imageStory("menu", "gin-and-tonic");
export const VodkaTonic = imageStory("menu", "vodka-tonic");
export const Cosmopolitan = imageStory("menu", "cosmopolitan");
export const MangoMargarita = imageStory("menu", "mango-margarita");
export const Paloma = imageStory("menu", "paloma");
export const CapeCodder = imageStory("menu", "cape-codder");
export const Mimosa = imageStory("menu", "mimosa");
export const StrawberryDaiquiri = imageStory("menu", "strawberry-daiquiri");
export const LemonDropMartini = imageStory("menu", "lemon-drop-martini");
export const BloodyMary = imageStory("menu", "bloody-mary");
export const TransfusionClassic = imageStory("menu", "transfusion-classic");
export const TransfusionBackNine = imageStory("menu", "transfusion-back-nine");
export const TransfusionFrontNine = imageStory("menu", "transfusion-front-nine");
