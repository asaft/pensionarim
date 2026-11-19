import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

// Hebcal's free Shabbat API. 281184 is the GeoNames id for Jerusalem.
const HEBCAL_URL =
  'https://www.hebcal.com/shabbat?cfg=json&geonameid=281184&M=on&lg=he'

export const fetchShabbatTimes = createAsyncThunk('shabbat/fetch', async () => {
  const res = await fetch(HEBCAL_URL)
  if (!res.ok) throw new Error(`Hebcal responded ${res.status}`)
  const data = await res.json()
  const find = (category) => data.items.find((item) => item.category === category)
  return {
    city: 'ירושלים',
    parasha: find('parashat')?.hebrew ?? null,
    candles: find('candles')?.date ?? null,
    havdalah: find('havdalah')?.date ?? null,
  }
})

const shabbatSlice = createSlice({
  name: 'shabbat',
  initialState: { status: 'idle', times: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchShabbatTimes.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchShabbatTimes.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.times = action.payload
      })
      .addCase(fetchShabbatTimes.rejected, (state) => {
        state.status = 'failed'
      })
  },
})

export default shabbatSlice.reducer
