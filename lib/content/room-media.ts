export type RoomVariant = "bedroom" | "kitchen" | "living" | "rooftop" | "mineral-pool"

export type RoomMedia = {
  key: string
  variant?: RoomVariant
  images: string[]
  isMaster?: boolean
}

export const ROOM_MEDIA: RoomMedia[] = [
  {
    key: "bedroom1",
    images: [
      "/images/S__11059205_0.jpg",
      "/images/S__11059204_0.jpg",
      "/images/S__11059206_0.jpg",
      "/images/S__11059207_0.jpg",
      "/images/S__11059208_0.jpg",
    ],
  },
  {
    key: "bedroom2",
    images: [
      "/images/S__11059212_0.jpg",
      "/images/S__11059211_0.jpg",
      "/images/S__11059213_0.jpg",
      "/images/S__11059214_0.jpg",
    ],
  },
  {
    key: "master",
    images: [
      "/images/S__11059217_0.jpg",
      "/images/S__11059218_0.jpg",
      "/images/S__11059219_0.jpg",
      "/images/S__11059220_0.jpg",
      "/images/S__11059221_0.jpg",
      "/images/S__11059222_0.jpg",
      "/images/S__11059223_0.jpg",
    ],
    isMaster: true,
  },
  {
    key: "family",
    images: [
      "/images/S__11059226_0.jpg",
      "/images/S__11059227_0.jpg",
      "/images/S__11059228_0.jpg",
      "/images/S__11059229_0.jpg",
      "/images/S__11059230_0.jpg",
      "/images/S__11059231_0.jpg",
      "/images/S__11059232_0.jpg",
    ],
  },
  {
    key: "bedroom5",
    images: [
      "/images/S__15802483.jpg",
      "/images/S__15802484.jpg",
      "/images/bk1-260502-25.jpg",
    ],
  },
  {
    key: "mineralPool",
    variant: "mineral-pool",
    images: [
      "/images/final-260502-11.jpg",
      "/images/final-260502-15.jpg",
      "/images/final-260502-17.jpg",
      "/images/final-260502-18.jpg",
      "/images/final-260502-35.jpg",
      "/images/bkluxury-260331-7.jpg",
    ],
  },
  {
    key: "kitchen",
    variant: "kitchen",
    images: [
      "/images/final-260502-44.jpg",
      "/images/setup-260503-50.jpg",
      "/images/setup-260503-53.jpg",
      "/images/setup-260503-56.jpg",
      "/images/setup-260503-59.jpg",
      "/images/setup-260503-60.jpg",
      "/images/setup-260503-70.jpg",
      "/images/setup-260503-74.jpg",
      "/images/setup-260503-75.jpg",
      "/images/setup-260503-76.jpg",
      "/images/setup-260503-77.jpg",
      "/images/setup-260503-78.jpg",
      "/images/setup-260503-79.jpg",
      "/images/setup-260503-81.jpg",
    ],
  },
  {
    key: "living",
    variant: "living",
    images: [
      "/images/final-260502-22.jpg",
      "/images/final-260502-19.jpg",
      "/images/final-260502-33.jpg",
      "/images/ota-260406-13.jpg",
      "/images/ota-260406-17.jpg",
      "/images/bkluxury-260331-54.jpg",
      "/images/bkluxury-260331-55.jpg",
      "/images/bkluxury-260331-56.jpg",
    ],
  },
]
