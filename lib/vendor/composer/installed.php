<?php namespace Search_Console;

return array(
    'root' => array(
        'name' => 'tropicalista/searchconsole',
        'pretty_version' => 'dev-master',
        'version' => 'dev-master',
        'reference' => 'eb011bb45edd967772f849cee341ca529cbe6544',
        'type' => 'wordpress-plugin',
        'install_path' => __DIR__ . '/../../',
        'aliases' => array(),
        'dev' => \true,
    ),
    'versions' => array(
        'appsero/client' => array(
            'pretty_version' => 'dev-develop',
            'version' => 'dev-develop',
            'reference' => 'aef4cf138ab4f348cee4e2f20f7d3cd815db0877',
            'type' => 'library',
            'install_path' => __DIR__ . '/../appsero/client',
            'aliases' => array(
                0 => '9999999-dev',
            ),
            'dev_requirement' => \false,
        ),
        'formello-forms/core' => array(
            'pretty_version' => 'dev-main',
            'version' => 'dev-main',
            'reference' => '142b00e1821f9849645ca7bf382d5803ed4d3c2a',
            'type' => 'library',
            'install_path' => __DIR__ . '/../formello-forms/core',
            'aliases' => array(),
            'dev_requirement' => \false,
        ),
        'tropicalista/searchconsole' => array(
            'pretty_version' => 'dev-master',
            'version' => 'dev-master',
            'reference' => 'eb011bb45edd967772f849cee341ca529cbe6544',
            'type' => 'wordpress-plugin',
            'install_path' => __DIR__ . '/../../',
            'aliases' => array(),
            'dev_requirement' => \false,
        ),
    ),
);
