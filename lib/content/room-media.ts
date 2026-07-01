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
      "https://img2.pic.in.th/S__11059205_0.jpg",
      "https://img1.pic.in.th/images/S__11059204_0.jpg",
      "https://img2.pic.in.th/S__11059206_0.jpg",
      "https://img2.pic.in.th/S__11059207_0.jpg",
      "https://img1.pic.in.th/images/S__11059208_0.jpg",
    ],
  },
  {
    key: "bedroom2",
    images: [
      "https://img2.pic.in.th/S__11059212_0.jpg",
      "https://img2.pic.in.th/S__11059211_0.jpg",
      "https://img1.pic.in.th/images/S__11059213_0.jpg",
      "https://img1.pic.in.th/images/S__11059214_0.jpg",
    ],
  },
  {
    key: "master",
    images: [
      "https://img1.pic.in.th/images/S__11059217_0.jpg",
      "https://img2.pic.in.th/S__11059218_0.jpg",
      "https://img2.pic.in.th/S__11059219_0.jpg",
      "https://img2.pic.in.th/S__11059220_0.jpg",
      "https://img1.pic.in.th/images/S__11059221_0.jpg",
      "https://img2.pic.in.th/S__11059222_0.jpg",
      "https://img1.pic.in.th/images/S__11059223_0.jpg",
    ],
    isMaster: true,
  },
  {
    key: "family",
    images: [
      "https://img2.pic.in.th/S__11059226_0.jpg",
      "https://img1.pic.in.th/images/S__11059227_0.jpg",
      "https://img2.pic.in.th/S__11059228_0.jpg",
      "https://img2.pic.in.th/S__11059229_0.jpg",
      "https://img2.pic.in.th/S__11059230_0.jpg",
      "https://img1.pic.in.th/images/S__11059231_0.jpg",
      "https://img1.pic.in.th/images/S__11059232_0.jpg",
    ],
  },
  {
    key: "bedroom5",
    images: [
      "https://img2.pic.in.th/S__15802483.jpg",
      "https://img1.pic.in.th/images/S__15802484.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_-BK1_260502_25.jpg",
    ],
  },
  {
    key: "mineralPool",
    variant: "mineral-pool",
    images: [
      "https://img1.pic.in.th/images/LINE_ALBUM_final-pic_260502_11.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_final-pic_260502_15.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_final-pic_260502_17.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_final-pic_260502_18.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_final-pic_260502_35.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_new-bkluxury_260331_7.jpg",
    ],
  },
  {
    key: "kitchen",
    variant: "kitchen",
    images: [
      "https://img2.pic.in.th/LINE_ALBUM_final-pic_260502_44.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_50.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_set-up-_260503_53.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_56.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_59.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_60.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_70.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_set-up-_260503_74.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_75.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_set-up-_260503_76.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_set-up-_260503_77.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_78.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_set-up-_260503_79.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_set-up-_260503_81.jpg",
    ],
  },
  {
    key: "living",
    variant: "living",
    images: [
      "https://img1.pic.in.th/images/LINE_ALBUM_final-pic_260502_22.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_final-pic_260502_19.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_final-pic_260502_33.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_For-OTA_260406_13.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_For-OTA_260406_17.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_new-bkluxury_260331_54.jpg",
      "https://img2.pic.in.th/LINE_ALBUM_new-bkluxury_260331_55.jpg",
      "https://img1.pic.in.th/images/LINE_ALBUM_new-bkluxury_260331_56.jpg",
    ],
  },
]
