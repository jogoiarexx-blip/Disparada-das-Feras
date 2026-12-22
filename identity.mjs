// Dicionário de identidade: marcos, piso e atmosfera independentes da física.
export const identity={
 feira:{ground:0xe7a955,edge:0xea6a43,roof:0xd44545,weather:'pollen',landmark:'Mercado dos Cataventos',mark:'feira',sections:[92,280,398,728]},
 pomar:{ground:0xe3c173,edge:0x83b846,roof:0x6aac44,weather:'petal',landmark:'Jardins suspensos',mark:'pomar',sections:[105,258,370,735]},
 porto:{ground:0xb67849,edge:0x2bb4c7,roof:0x218db0,weather:'sea',landmark:'Cais dos faróis',mark:'porto',sections:[105,252,385,740]},
 vila:{ground:0x8195a7,edge:0x36abc4,roof:0x6485a4,weather:'rain',landmark:'Rua dos aquedutos',mark:'vila',sections:[94,260,381,730]},
 mangue:{ground:0x8b7757,edge:0x3b9c84,roof:0x307963,weather:'mist',landmark:'Passarela das raízes',mark:'mangue',sections:[95,275,394,738]},
 queda:{ground:0x9faec4,edge:0x9b8be1,roof:0x548cbd,weather:'spray',landmark:'Mirantes da cascata',mark:'queda',sections:[105,284,385,744]},
 fornos:{ground:0xb27b60,edge:0xe6823c,roof:0x88433e,weather:'ember',landmark:'Fornalhas da serra',mark:'fornos',sections:[95,256,382,735]},
 mina:{ground:0x8b7c79,edge:0xd6ad5a,roof:0x6a5166,weather:'dust',landmark:'Galerias de cristal',mark:'mina',sections:[95,260,390,745]},
 carnaval:{ground:0xaa7294,edge:0xda60b6,roof:0x8b3d83,weather:'confetti',landmark:'Avenida das alegorias',mark:'carnaval',sections:[96,260,391,737]},
 observatorio:{ground:0x7891b0,edge:0x65cbea,roof:0x526aa1,weather:'wind',landmark:'Portal dos astros',mark:'observatorio',sections:[95,260,390,740]},
 lua:{ground:0x9e90ba,edge:0xa99af0,roof:0x6b589e,weather:'stars',landmark:'Terraços lunares',mark:'lua',sections:[95,260,390,740]},
 coroa:{ground:0xbba57f,edge:0xddb950,roof:0x9d7851,weather:'wind',landmark:'Salões da ventania',mark:'coroa',sections:[95,260,390,740]}
}
// modo de clima: deriva estética, não altera aderência nem colisões.
export const atmospheres={
 pollen:[0xffe8a1,0.7,.25,0],petal:[0xffafd0,1.3,-.5,0],sea:[0xbbfaff,2.2,.4,1],rain:[0xc8efff,1.1,-12,1],
 mist:[0xb5f4d3,.35,-.12,0],spray:[0xd5f6ff,1.4,2,1],ember:[0xffa441,.4,1.7,0],dust:[0xffdc92,.9,.4,0],
 confetti:[0xff80d4,1.6,-.7,2],wind:[0xbffaff,5,.2,1],stars:[0xc9c4ff,.25,.04,0]
}
