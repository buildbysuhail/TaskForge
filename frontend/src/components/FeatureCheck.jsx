import React, { useState } from 'react'
import TFCommonModal from './common/modals/TFCommonModal'
import TFCommonDrawer from './common/TFCommonDrawer'
import { Button } from './ui/button'
import { Input } from './ui/input'
import TFSelect from './common/TFSelect'

function FeatureCheck() {

    const [open, setOpen] = useState(false);

  return (
    <div className='flex flex-col h-screen'>
        <div className="flex flex-col justify-center">
      <h3 className='text-2xl font-bold mt-2 text-center'>Feature Check</h3>
      <p className='p-3 text-sm text-gray-800 dark:text-zinc-400'>This page is used for the purpose validating, testing, debugging of each components that are developing for this project</p>
        {/* <p className='ms-3 font-semibold'>TFCommonModal:</p> */}
        </div>
        
          <TFSelect
  placeholder="Test Select"
  options={[
    { label: "Alex", value: "alex" },
    { label: "John", value: "john" },
    { label: "Sarah", value: "sarah" },
  ]}
  onValueChange={(value) => console.log(value)}
/>
    </div>
  )
}

export default FeatureCheck
